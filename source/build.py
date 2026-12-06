files=['core0','core1','q8','m135','m137','chem','phys','proofs','variety','physx','examx','examfmt','figs','lx135','lx137','lxchem','lxphys','lxexam','tutor','engine','tools','mathx','ws','sci','lib','docs','reader','custom','starmap','learn','app4']
sh=open('shell4.html').read()
open('index.html','w').write(sh.replace('/*BUNDLE*/','\n'.join(open(f'src/{f}.js').read() for f in files)))
