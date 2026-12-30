// Legacy report-uri delivers one application/csp-report per request.
// Only bounded labels reach the access log. Treat every field as untrusted.
const directives = [
    'default-src', 'script-src', 'script-src-elem', 'script-src-attr',
    'style-src', 'style-src-elem', 'style-src-attr', 'img-src', 'font-src',
    'connect-src', 'media-src', 'object-src', 'frame-src', 'worker-src',
    'manifest-src', 'base-uri', 'frame-ancestors', 'form-action'
];

function origin(value) {
    if (['inline', 'eval', 'wasm-eval', 'data', 'blob'].includes(value)) return value;
    if (/^data:/i.test(value)) return 'data';
    if (/^blob:/i.test(value)) return 'blob';
    if (/^https:\/\/api\.dakinissystems\.com(?:[/?#]|$)/i.test(value)) return 'self';
    if (/^https:\/\/api\.akoenet\.dakinissystems\.com(?:[/?#]|$)/i.test(value)) return 'akoenet';
    if (/^https?:\/\//i.test(value)) return 'external';
    return 'other';
}

function collect(r) {
    if (r.method !== 'POST') return r.return(405);
    if (!/^application\/csp-report(?:\s*;|$)/i.test(r.headersIn['Content-Type'] || ''))
        return r.return(415);
    let report;
    try {
        report = JSON.parse(r.requestText)['csp-report'];
    } catch (e) {
        return r.return(400);
    }
    if (!report || typeof report['document-uri'] !== 'string' ||
        typeof report['blocked-uri'] !== 'string') return r.return(400);
    const directive = report['effective-directive'] || report['violated-directive'];
    if (typeof directive !== 'string') return r.return(400);
    const doc = report['document-uri'];
    r.variables.csp_route = /^https:\/\/api\.dakinissystems\.com\/akoenet\/docs(?:[/?#]|$)/i.test(doc)
        ? 'docs' : origin(doc) === 'self' ? 'gateway' : 'other';
    r.variables.csp_directive = directives.includes(directive) ? directive : 'other';
    r.variables.csp_origin = origin(report['blocked-uri']);
    r.return(204);
}

// Keep the upstream policy intact except for the known Swagger script directive.
// Never tag arbitrary inline markup or allow all inline scripts.
function docs(r) {
    if (r.status !== 200 || !/^text\/html(?:;|$)/i.test(r.headersOut['Content-Type'] || '')) return;
    const enforced = 'Content-Security-Policy';
    const reporting = enforced + '-Report-Only';
    const policy = r.headersOut[enforced];
    const directive = /(^|;)(\s*script-src\s+'self')(?=\s*(;|$))/i;
    if (!policy || policy.includes(',') || !directive.test(policy)) return;

    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    const nonce = Buffer.from(bytes).toString('base64');
    const replacement = "$1$2 'nonce-" + nonce + "'";
    r.headersOut[enforced] = policy.replace(directive, replacement);
    // Nginx builds may run add_header before or after this filter.
    const header = r.headersOut[reporting];
    let reportPolicy = (header || r.variables.gateway_csp).replace(directive, replacement);
    // Safari 27 desktop reports style-src-attr while Swagger builds SELECTs.
    // CSP cannot scope attributes by tag. Only relax the known docs rule,
    // leaving style elements, scripts and every enforced directive unchanged.
    // Only the docs report-only policy varies. Never use UA detection for enforcement.
    const ua = r.headersIn['User-Agent'] || '';
    if (/Macintosh;.*AppleWebKit\/.*Version\/27\.[0-9.]+ Safari\//.test(ua)) {
        reportPolicy = reportPolicy.replace(
            /style-src-attr 'unsafe-hashes' 'sha256-[A-Za-z0-9+/=]+';/,
            "style-src-attr 'unsafe-inline';"
        );
    }
    if (header) r.headersOut[reporting] = reportPolicy;
    else r.variables.gateway_csp = reportPolicy;
    r.headersOut['Cache-Control'] = 'private, no-store';
    delete r.headersOut['ETag'];
    delete r.headersOut['Last-Modified'];
}

export default {collect, docs};
