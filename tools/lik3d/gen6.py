# Pravi podatke za 3D likove portala (docs/lik3d-data.js) i sklapa motor (docs/lik3d.js) iz pomocnih funkcija + lik3d-engine.js
import json, re, sys, shutil
g5=open('/home/claude/lik3d/gen5.py').read(); exec(g5[:g5.index("JS=r'''")])
HELP=g5[g5.index("function shape(d){"):g5.index("var TX={}, todo=[];")]
TOPL=['base','tee','hood','jkt','puf']; SHL=['white','lime','black','red']
SHC={'white':W,'lime':L,'black':'#3a3e41','red':'#ff5a3c'}
def strip(b):
    b=re.sub(r'<path d="M14 -8 Q31 -8 31 14 V26 Q31 40 17 40 H9 Q22 33 22 16 Q22 2 14 -8Z"[^>]*/>','',b); return b[b.index('<rect x="-25" y="28"'):]
D={'sp':{}, 'topc':{k:TOPS[k][0] for k in TOPL}, 'botc':BOTC, 'shoe':{'d':'M-38 82 Q-38 66 -20 66 H-7 Q-1 66 -1 73 V82 Q-1 87 -6 87 H-33 Q-38 87 -38 82 Z','vb':[-38,66,37,21],'t':{}}, 'torsob':{}, 'torso':{'d':'M-22 -8 Q0 -13 22 -8 Q41 14 39 33 Q33 51 0 51 Q-33 51 -39 33 Q-41 14 -22 -8 Z','vb':[-42,-14,84,68]}}
for sh in SHL: D['shoe']['t'][sh]=tex((-38,66,37,21),strip(body('fox','base','cheer','jeans',sh,False)),SHC[sh])['svg']
for tp in TOPL: D['torsob'][tp]=tex((-42,-14,84,68),f'<g transform="translate(8 2) scale(-.8 .8)"><rect width="20" height="20" rx="4" fill="{L}"/><path d="M6 6 l8 8 M14.500 7.500 V14.500 H7.500" fill="none" stroke="{K}" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></g>',TOPS[tp][0])['svg']
for sp in ('fox','wolf','owl','rabbit','lynx','falcon'):
    p=part(sp); s=SP[sp]
    D['sp'][sp]=dict(col=s['c'],dark=s['d'],cream=s['m'],iris=s['iris'],bird=1 if sp in BIRD else 0,tail={'fox':'big','wolf':'mid','rabbit':'bob','lynx':'stub'}.get(sp,''),nose='#ff8fa3' if sp=='rabbit' else '',
        head=dict(d=p['head']['d'],vb=list(HEADVB),t=[p['head'][k]['svg'] for k in ('t','t2','t3','t4','t5','t6')],tb=p['head']['tb']['svg']),
        ear=dict(d=p['ear']['d'],vb=list(p['ear']['t']['vb']),t=p['ear']['t']['svg']),
        torso={tp:tex((-42,-14,84,68),strip(body(sp,tp,'cheer','jeans','white',False)),TOPS[tp][0])['svg'] for tp in TOPL})
open('/home/claude/ulov/docs/lik3d-data.js','w').write('window.ULOV_3D_DATA='+json.dumps(D,separators=(',',':'))+';\n')
eng=open('/home/claude/lik3d/lik3d-engine.js').read().replace('/*__HELPERS__*/',HELP)
open('/home/claude/ulov/docs/lik3d.js','w').write(eng)
import os; os.makedirs('/home/claude/ulov/docs/lik3d',exist_ok=True); shutil.copy('/home/claude/lik3d/node_modules/three/build/three.min.js','/home/claude/ulov/docs/lik3d/three.min.js')
print('data kb',os.path.getsize('/home/claude/ulov/docs/lik3d-data.js')//1024,'engine kb',os.path.getsize('/home/claude/ulov/docs/lik3d.js')//1024)
