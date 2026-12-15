"""Representative lanyard part renders (D-462). Writes 7 SVGs (viewBox 240x180, 4:3) to the folder given as argv[1]."""
import sys, os

OUT = sys.argv[1]

DEFS = """<defs>
<linearGradient id="mt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7C838E"/><stop offset=".35" stop-color="#F4F6F9"/><stop offset=".6" stop-color="#B9BFC8"/><stop offset="1" stop-color="#6A717C"/></linearGradient>
<linearGradient id="mtv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2F4F7"/><stop offset=".5" stop-color="#AEB4BE"/><stop offset="1" stop-color="#6E7580"/></linearGradient>
<linearGradient id="pl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4C515C"/><stop offset=".55" stop-color="#2A2D34"/><stop offset="1" stop-color="#17191E"/></linearGradient>
<linearGradient id="plh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2A2D34"/><stop offset=".5" stop-color="#454A55"/><stop offset="1" stop-color="#1D1F25"/></linearGradient>
<linearGradient id="st" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#232A72"/><stop offset=".22" stop-color="#3A43A2"/><stop offset=".78" stop-color="#323A93"/><stop offset="1" stop-color="#1E2463"/></linearGradient>
<linearGradient id="sth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#232A72"/><stop offset=".25" stop-color="#3A43A2"/><stop offset=".75" stop-color="#323A93"/><stop offset="1" stop-color="#1E2463"/></linearGradient>
<pattern id="rib" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 2h4" stroke="#000" stroke-opacity=".12" stroke-width="1"/></pattern>
<pattern id="ribv" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M2 0v4" stroke="#000" stroke-opacity=".12" stroke-width="1"/></pattern>
<pattern id="weave" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 0l3 3M3 0L0 3" stroke="#8C7A5C" stroke-opacity=".18" stroke-width=".6"/></pattern>
<filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#0B0E24" flood-opacity=".22"/></filter>
<filter id="shs" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.5" flood-color="#0B0E24" flood-opacity=".3"/></filter>
</defs>"""


def svg(name, label, body):
    s = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180" role="img" aria-label="{label}">'
         f'<title>{label}</title>{DEFS}{body}</svg>\n')
    with open(os.path.join(OUT, f'lanyard-{name}.svg'), 'w', encoding='utf-8', newline='\n') as f:
        f.write(s)


def strap_v(x, y0, y1, w=30):
    """Vertical strap with woven ribs and soft edge shading, folding into the end cap."""
    return (f'<rect x="{x - w / 2}" y="{y0}" width="{w}" height="{y1 - y0}" fill="url(#st)"/>'
            f'<rect x="{x - w / 2}" y="{y0}" width="{w}" height="{y1 - y0}" fill="url(#rib)"/>'
            f'<path d="M{x - w / 2 + 3} {y0}V{y1}" stroke="#fff" stroke-opacity=".12"/>')


def endcap(x, y, w=26, h=14):
    """Metal crimp end that closes the strap."""
    return (f'<rect x="{x - w / 2}" y="{y}" width="{w}" height="{h}" rx="3" fill="url(#mt)"/>'
            f'<path d="M{x - w / 2 + 2} {y + h / 2 - 2}h{w - 4}M{x - w / 2 + 2} {y + h / 2 + 2}h{w - 4}" stroke="#5E6570" stroke-opacity=".45"/>')


def ring(x, y, r, t=3.2):
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="#6A717C" stroke-width="{t + 1.2}"/>'
            f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="url(#mtv)" stroke-width="{t}"/>')


def clasp(x, y, s=1.0):
    """Lobster-claw clasp hanging from (x, y): swivel barrel, then the claw with its spring trigger."""
    g = f'<g transform="translate({x} {y}) scale({s})" filter="url(#shs)">'
    g += '<rect x="-5" y="0" width="10" height="9" rx="2.5" fill="url(#mt)"/>'
    g += '<rect x="-3.2" y="9" width="6.4" height="7" rx="1.5" fill="url(#mt)"/>'
    # claw: outer body minus inner opening (even-odd), with the gate gap at the upper right
    g += ('<path fill-rule="evenodd" fill="url(#mt)" stroke="#5E6570" stroke-width=".8" d="'
          'M0 15C14 16 21 34 17 49 14 60 6 66 -1 66 -9 66 -17 58 -18 47 -19 32 -12 17 0 15Z'
          'M1 23C9 24 12 35 10 45 8 53 4 57 -1 57 -6 57 -10 52 -10 45 -10 35 -7 24 1 23Z"/>')
    g += '<path d="M8 21 13 30" stroke="#F4F6F9" stroke-width="3.2" stroke-linecap="round"/>'  # gate
    g += '<path d="M8 21 13 30" stroke="#6A717C" stroke-width="1" stroke-linecap="round" stroke-opacity=".6"/>'
    g += '<rect x="13" y="37" width="7" height="9" rx="2" fill="url(#mtv)" stroke="#5E6570" stroke-width=".7"/>'  # trigger
    g += '<path d="M-13 33C-14 42 -12 52 -6 58" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round"/>'
    g += '</g>'
    return g


# 1. Single hook
svg('single-hook', 'Representative single hook',
    f'<g filter="url(#sh)">{strap_v(120, -2, 52)}<path d="M105 50h30l-4 10h-22z" fill="#262D78"/>{endcap(120, 56)}</g>'
    + ring(120, 78, 6) + clasp(120, 84, 1.25))

# 2. 3-in-1 attachment: hook, key ring and phone loop from one ring
three = f'<g filter="url(#sh)">{strap_v(120, -2, 30)}<path d="M105 28h30l-4 9h-22z" fill="#262D78"/>{endcap(120, 33)}</g>'
three += ring(120, 54, 6)
three += '<path d="M115 58 86 76M120 60v13M125 58 154 76" stroke="#7C838E" stroke-width="2.4" stroke-linecap="round"/>'
three += ring(86, 79, 3.5, 2.4) + clasp(86, 82, 0.95)
three += ring(120, 104, 22, 4.2) + '<path d="M104 92a22 22 0 0 1 10-9" stroke="#fff" stroke-opacity=".8" stroke-width="1.5" fill="none"/>'
three += ring(120, 104, 19.5, 1.4)
three += ('<rect x="148" y="74" width="12" height="10" rx="3" fill="url(#pl)"/>'
          '<path d="M151 84C140 100 140 140 154 156 168 140 168 100 157 84" fill="none" stroke="#1F2228" stroke-width="3.2" stroke-linecap="round"/>'
          '<path d="M151 84C140 100 140 140 154 156" fill="none" stroke="#5A5F6B" stroke-width="1" stroke-linecap="round"/>')
svg('3in1', 'Representative 3-in-1 attachment', three)

# 3. Safety breakaway: two strap ends joined by a plastic clip
brk = (f'<rect x="-2" y="72" width="104" height="34" fill="url(#sth)"/><rect x="-2" y="72" width="104" height="34" fill="url(#ribv)"/>'
       f'<rect x="138" y="72" width="104" height="34" fill="url(#sth)"/><rect x="138" y="72" width="104" height="34" fill="url(#ribv)"/>')
brk += '<g filter="url(#sh)">'
brk += '<path d="M92 64h29v50H92a8 8 0 0 1-8-8V72a8 8 0 0 1 8-8z" fill="url(#pl)"/>'
brk += '<path d="M119 64h29a8 8 0 0 1 8 8v34a8 8 0 0 1-8 8h-29z" fill="url(#pl)"/>'
brk += '<path d="M92 66h27" stroke="#fff" stroke-opacity=".25" stroke-width="2" stroke-linecap="round"/><path d="M121 66h27" stroke="#fff" stroke-opacity=".25" stroke-width="2" stroke-linecap="round"/>'
brk += '<path d="M120 63v52" stroke="#0E0F12" stroke-width="2"/>'
brk += ''.join(f'<path d="M{x} 78v22" stroke="#000" stroke-opacity=".35" stroke-width="1.6" stroke-linecap="round"/>' for x in (96, 101, 139, 144))
brk += '</g>'
svg('breakaway', 'Representative safety breakaway clip', brk)

# 4. ID card holder hanging from a clasp
idh = f'<g filter="url(#sh)">{strap_v(120, -2, 10, 24)}{endcap(120, 10, 22, 11)}</g>' + clasp(120, 21, 0.62)
idh += '<g filter="url(#sh)" transform="translate(120 56) scale(.86) translate(-120 -58)">'
idh += '<rect x="68" y="58" width="104" height="116" rx="10" fill="#DDE6F2" fill-opacity=".85" stroke="#AFC0D6" stroke-width="1.6"/>'
idh += '<rect x="106" y="64" width="28" height="7" rx="3.5" fill="#fff" stroke="#AFC0D6"/>'
idh += '<rect x="77" y="78" width="86" height="88" rx="5" fill="#fff"/>'
idh += '<rect x="77" y="78" width="86" height="16" rx="5" fill="#2D3487"/><rect x="77" y="88" width="86" height="6" fill="#2D3487"/>'
idh += '<rect x="85" y="101" width="28" height="34" rx="3" fill="#E3D7C5"/><circle cx="99" cy="113" r="7" fill="#C9B79C"/><path d="M88 135c2-9 20-9 22 0" fill="#C9B79C"/>'
idh += '<rect x="119" y="104" width="36" height="5" rx="2.5" fill="#2D3487" fill-opacity=".75"/><rect x="119" y="114" width="26" height="4" rx="2" fill="#B5BCC7"/><rect x="119" y="122" width="30" height="4" rx="2" fill="#B5BCC7"/>'
idh += ''.join(f'<rect x="{85 + i * 3.5}" y="146" width="{1.6 if i % 3 else 2.6}" height="10" fill="#3A3E49"/>' for i in range(20))
idh += '<path d="M72 64 168 170" stroke="#fff" stroke-opacity=".35" stroke-width="10"/>'
idh += '</g>'
svg('id-holder', 'Representative ID card holder', idh)

# 5. Detachable buckle between strap and hook
bk = f'<g filter="url(#sh)">{strap_v(120, -2, 28)}'
bk += '<path d="M100 26h40a6 6 0 0 1 6 6v20a6 6 0 0 1-6 6h-40a6 6 0 0 1-6-6V32a6 6 0 0 1 6-6z" fill="url(#pl)"/>'
bk += '<path d="M100 28h40" stroke="#fff" stroke-opacity=".22" stroke-width="2" stroke-linecap="round"/>'
bk += '<rect x="96" y="36" width="5" height="12" rx="1.5" fill="#101114"/><rect x="139" y="36" width="5" height="12" rx="1.5" fill="#101114"/>'
bk += '<path d="M104 58h32l-5 20h-22z" fill="url(#plh)"/>'
bk += '<path d="M109 78h22v8h-22z" fill="url(#st)"/>'
bk += f'{endcap(120, 84, 22, 11)}</g>' + ring(120, 101, 5) + clasp(120, 106, 1.0)
svg('buckle', 'Representative detachable buckle', bk)

# 6. Woven logo patch on a horizontal strap
wv = '<rect x="-2" y="68" width="244" height="44" fill="url(#sth)"/><rect x="-2" y="68" width="244" height="44" fill="url(#ribv)"/>'
wv += '<g filter="url(#sh)">'
wv += '<rect x="62" y="48" width="116" height="84" rx="8" fill="#2D3487"/>'
wv += '<rect x="66" y="52" width="108" height="76" rx="5" fill="#F3EEE4"/><rect x="66" y="52" width="108" height="76" rx="5" fill="url(#weave)"/>'
wv += '<rect x="64" y="50" width="112" height="80" rx="6.5" fill="none" stroke="#F3EEE4" stroke-width="1.6" stroke-dasharray="2.4 2"/>'
wv += '<g transform="translate(120 90)"><path d="M-30 -12 -21 -17 -12 -12V-2L-21 3 -30 -2Z" fill="#F26B38"/>'
wv += '<rect x="-6" y="-14" width="38" height="8" rx="2" fill="#2D3487"/><rect x="-6" y="-2" width="28" height="5" rx="2" fill="#2D3487" fill-opacity=".55"/>'
wv += '<rect x="-30" y="10" width="62" height="3" rx="1.5" fill="#2D3487" fill-opacity=".25"/></g>'
wv += '</g>'
svg('woven-patch', 'Representative woven logo patch', wv)

# 7. PVC logo patch: soft rubber with a raised edge and logo
pv = '<rect x="-2" y="68" width="244" height="44" fill="url(#sth)"/><rect x="-2" y="68" width="244" height="44" fill="url(#ribv)"/>'
pv += '<g filter="url(#sh)">'
pv += '<rect x="68" y="42" width="104" height="96" rx="24" fill="url(#pl)"/>'
pv += '<rect x="75" y="49" width="90" height="82" rx="19" fill="none" stroke="#5B606C" stroke-width="3"/>'
pv += '<rect x="75" y="49" width="90" height="82" rx="19" fill="none" stroke="#0E0F12" stroke-width="1" transform="translate(0 1.5)"/>'
pv += '<path d="M120 66l20 34h-40z" fill="#F26B38"/><path d="M120 66l20 34h-6l-14-24z" fill="#C24E22"/><path d="M120 66l-20 34" stroke="#FFB08F" stroke-width="1.4"/>'
pv += '<rect x="98" y="108" width="44" height="7" rx="3.5" fill="#E9ECF1"/><rect x="98" y="108" width="44" height="2" rx="1" fill="#fff"/>'
pv += '<path d="M80 48c10-6 70-6 80 0" stroke="#fff" stroke-opacity=".18" stroke-width="3" fill="none" stroke-linecap="round"/>'
pv += '</g>'
svg('pvc-patch', 'Representative PVC logo patch', pv)
print('written')
