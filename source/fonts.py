# One place for Margin's fonts. Both builds (installable app and single-file copy) use this.
# Interface: Geist Sans 400/500/600/700. Code: Geist Mono 400. Math: STIX Two Text (400, 400 italic, Greek)
# with STIX Two Math as a symbol fallback (Greek, operators, arrows, ℤℝ…, super/subscripts), loaded only when needed.
LAT='U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
GRK='U+0370-0377,U+037A-037F,U+0384-038A,U+038C,U+038E-03A1,U+03A3-03FF'
SYM='U+0300-036F,U+0370-03FF,U+2000-206F,U+2070-209F,U+20D0-20FF,U+2100-214F,U+2190-21FF,U+2200-22FF,U+2308-230B,U+2329-232A,U+25A0-25A1,U+25B3,U+25CB,U+27E8-27E9,U+27F5-27FA'
FACES=[('Geist',400,'normal','Geist-Regular.woff2',None),('Geist',500,'normal','Geist-Medium.woff2',None),('Geist',600,'normal','Geist-SemiBold.woff2',None),('Geist',700,'normal','Geist-Bold.woff2',None),
 ('Geist Mono',400,'normal','GeistMono-Regular.woff2',None),
 ('STIX Two Text',400,'normal','stix-two-text-latin-400-normal.woff2',LAT),('STIX Two Text',400,'italic','stix-two-text-latin-400-italic.woff2',LAT),('STIX Two Text',400,'normal','stix-two-text-greek-400-normal.woff2',GRK),
 ('STIX Two Math',400,'normal','stix-two-math-symbols.woff2',SYM)]
PRELOAD=['Geist-Regular.woff2','Geist-Medium.woff2','Geist-SemiBold.woff2']
def font_css(base='fonts/'):
    return ''.join(f"@font-face{{font-family:'{f}';font-style:{st};font-weight:{w};font-display:swap;src:url({base}{file}) format('woff2'){';unicode-range:'+rng if rng else ''}}}\n" for f,w,st,file,rng in FACES)
def preload_tags(base='fonts/'):
    return ''.join(f'<link rel="preload" href="{base}{f}" as="font" type="font/woff2" crossorigin>\n' for f in PRELOAD)
