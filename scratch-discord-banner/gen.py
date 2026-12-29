# Writes server.html / profile.html; colours are the dark --alr-* tokens from custom.scss.
import re
d=re.search(r' d="([^"]+)"',open('../scratch-fourthwall-branding/alr-logo.svg').read()).group(1)
logo=lambda c:f'<svg class="{c}" viewBox="0 0 557 480"><path fill="#cc785c" fill-rule="evenodd" d="{d}"/></svg>'
base='''<!DOCTYPE html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=VT323&display=block"><style>
*{box-sizing:border-box;margin:0}body{width:%dpx;height:%dpx;overflow:hidden;position:relative;color:#ede8de;font-family:Inter;
background:radial-gradient(ellipse at 82%% 55%%,#33211a 0,#1a1917 48%%,#121110 100%%)}
body:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.17) 0 1px,transparent 1px 4px)}
body:before{content:"";position:absolute;left:0;right:0;top:28%%;height:26%%;background:linear-gradient(transparent,rgba(255,255,255,.045),transparent)}
svg,h1,.o{position:absolute}h1{font-weight:600;letter-spacing:-.035em;line-height:1.02;white-space:nowrap}
.o{font-family:VT323;line-height:1;letter-spacing:.04em;white-space:nowrap}.r{color:#e8775f}.r i{display:inline-block;width:.42em;height:.42em;border-radius:50%%;background:currentColor;margin-right:.3em;vertical-align:.08em}.u{color:#ede8de}
%s</style>'''
T="<h1>What's Unwritten<br>is not empty.</h1>"
O='<div class="o r"><i></i>REC</div><div class="o u">alrinitiative.com</div>'
open('server.html','w').write(base%(960,540,'''.w{width:600px;right:16px;top:14px;opacity:.19}
h1{font-size:104px;left:52px;top:204px}.o{font-size:52px;bottom:38px}.r{left:56px}.u{right:52px}''')+logo('w')+T+O)
open('profile.html','w').write(base%(680,240,'''.w{width:290px;right:8px;top:-6px;opacity:.19}
h1{font-size:50px;left:232px;top:62px}.o{font-size:27px;bottom:20px}.r{left:234px}.u{right:26px}''')+logo('w')+T+O)
