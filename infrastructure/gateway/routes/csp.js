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

export default {collect};
