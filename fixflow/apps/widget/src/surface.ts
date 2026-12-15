export const surface = `
<style>
:host{all:initial;position:fixed;inset:auto 22px 22px auto;z-index:2147483646;font:14px/1.5 system-ui,sans-serif;color:#0f172a;color-scheme:light;direction:ltr}
*{box-sizing:border-box}
[hidden]{display:none!important}
button,input,textarea{font:inherit;accent-color:#4f46e5}
button{border:0;cursor:pointer;border-radius:10px;display:inline-flex;align-items:center;justify-content:center;gap:9px;padding:11px 16px;background:#4f46e5;color:white;font-weight:650}
button:hover{filter:brightness(.96)}button:disabled{opacity:.58;cursor:default}
:focus-visible{outline:3px solid #9389ff;outline-offset:3px}
#launch{border-radius:40px;box-shadow:0 6px 22px #2e228338;padding:13px 21px}
svg{width:19px;height:19px}
dialog{margin:auto;width:min(444px,calc(100% - 24px));max-height:92dvh;overflow:auto;background:white;color:#11182b;border:1px solid #e1e4f0;border-radius:21px;padding:22px;box-shadow:0 30px 90px #11182735;font:inherit}
dialog>.row:first-child{position:sticky;top:-22px;z-index:2;background:white;padding:6px 0}dialog::backdrop{background:#0e14295c}
.row{display:flex;align-items:center;justify-content:space-between;gap:10px}
.brand{display:flex;gap:7px;align-items:center;color:#4f46e5;font-size:16px;font-weight:750;letter-spacing:-.5px}
h2{font-size:23px;line-height:1.25;letter-spacing:-.8px;margin:13px 0 5px}
p,small{color:#52617b;font-size:13px}p{margin:0 0 15px}
label{font-size:13px;font-weight:600}
textarea{box-sizing:border-box;width:100%;padding:11px;border:1px solid #cbd2e0;border-radius:9px;resize:vertical;min-height:82px;margin-top:6px;color:#0f172a;background:white;font-size:15px}
details{margin:10px 0;background:#f6f7fc;border:1px solid #e3e6f1;border-radius:11px;font-size:13px;padding:12px}
summary{cursor:pointer;font-weight:650}dl{margin:8px 0 0;display:grid;grid-template-columns:86px 1fr;gap:7px}
dt{color:#56657a}dd{margin:0;overflow-wrap:anywhere;white-space:pre-line}
.quiet{color:#44516b;background:#f2f4fa;padding:7px 11px;font-size:13px}
#close{font-size:21px;line-height:1;padding:6px 10px}
.approve{display:flex;align-items:flex-start;gap:9px;margin:15px 0;cursor:pointer;font-weight:500}
input{margin:2px 0 0;flex-shrink:0;width:16px;height:16px}
#send,#done{width:100%}
#feedback{color:#b42318;margin:9px 0;font-size:13px}
#preview{border:1px solid #dddff0;border-radius:9px;margin-top:10px;width:100%;height:128px;background:white;display:block}
#success{text-align:center;padding-top:10px}.tick{margin:auto;background:#ccfbf1;color:#08796c;border-radius:50%;width:48px;line-height:48px;font-size:25px}
@media(max-width:500px){:host{right:14px;bottom:14px}dialog{padding:17px}dialog>.row:first-child{top:-17px}}
</style>
<button type="button" id="launch" aria-haspopup="dialog"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="6" y="6" width="12" height="15" rx="6"/><path d="m9 6-2-3m8 3 2-3M6 11 3 8m15 3 3-3M6 14H2m16 0h4M7 18l-4 3m14-3 4 3m-9-7v6"/></svg>Report a bug</button>
<dialog aria-labelledby="title">
<div class="row"><span class="brand"><svg viewBox="0 0 36 36"><rect width="36" height="36" rx="10" fill="currentColor"/><path fill="white" d="M7 13l5-6h18l-5 6zm0 8 5-6h12l-5 6zm0 8 5-6h6l-5 6z"/></svg>FixFlow</span><button class="quiet" type="button" aria-label="Close report" id="close">×</button></div>
<h2 id="title">Report a bug</h2>
<form>
<p>Describe what happened. Leave out personal details, passwords and payment information.</p>
<label for="description">What went wrong?</label>
<textarea id="description" placeholder="I clicked Place order, but checkout failed…" autofocus required minlength="5" maxlength="600"></textarea>
<details open><summary>Technical context</summary><dl></dl></details>
<div class="row"><button type="button" id="attach" class="quiet">+ Add masked screenshot</button><small>No text or images</small></div>
<canvas id="preview" aria-label="Masked layout preview" width="680" height="256" hidden></canvas>
<label class="approve"><input id="consent" required type="checkbox"/>I agree to send this description, the listed diagnostics and any previewed layout to the project team.</label>
<div id="feedback" role="alert"></div>
<button type="submit" id="send" disabled>Send report</button>
</form>
<div id="success" role="status" hidden><div class="tick">✓</div><h2>Report sent</h2><p>Thank you. The project team can now review your report.</p><button id="done">Done</button></div>
</dialog>`;
