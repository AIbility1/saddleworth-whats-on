# The middle of Lees. Every front drawn from 2026 street photographs (Mapillary, CC BY-SA, by mappo2), looked at and not copied in.
# x runs in metres from the left as you face the front, z up from the pavement. On the south side the left is the east end.
START=0;TREE=(-37.5,20.5);CROSS=[-104,45];PUBS={1133304833,1156162658};MIX=['dark','dark','buff','brick']
mk('spicen',(.012,.03,.17));mk('bryell',(.86,.74,.02));mk('mint',(.36,.60,.50));mk('lilac',(.42,.33,.52));mk('cream',(.62,.55,.42));mk('bluef',(.03,.17,.42));mk('brickp',(.26,.055,.04),tex='brick',scale=2.4,tint=(.62,.30,.28));mk('paintw',(.62,.61,.57));mk('paintc',(.60,.55,.45));mk('lees',(.02,.10,.42));mk('stoneb',(.30,.24,.17));mk('timb',(.03,.022,.018))
OV_.update({1131131499:(6.9,9.0),1131131500:(6.6,9.4),1131184939:(9.4,11.6),1131045214:(8.5,9.6),1131045212:(8.2,9.6),1131045231:(6.4,6.8),1131045243:(6.3,8.4),1133304833:(8.6,11.0),1131184931:(5.5,7.4),1131184949:(6.2,7.6),1131184946:(6.0,7.8),1131131478:(5.4,7.2),1131131480:(6.6,8.6)})
OV_.update({1131184930:(5.4,7.2),1131184940:(6.3,8.0),1131184941:(6.3,8.0),1131131472:(7.0,9.0),1131131473:(6.4,8.6),1131131475:(6.0,8.2),1131131477:(5.7,7.6),1131131478:(6.4,8.2),1131131479:(6.1,7.9),1131131494:(6.5,9.5),1131131496:(7.0,9.2),1152269521:(6.1,8.2),1152269522:(5.9,8.0),1152269523:(6.0,8.0),1152269524:(6.2,9.4),1131045232:(6.3,8.8),1131045210:(4.4,5.6),1131045211:(4.4,5.6),1131045209:(4.7,8.0)})
def roof(i,e,g,x=None):   # put a roof right where the survey and the photographs disagree: eaves, ridge, and the ridge along the front that starts at x
    b=BY_[i]
    for r in b['r']: r.pop('flat',None);r.update(eave=b['lo']+e,ridge=b['lo']+g)
    if x is not None:
        ps=[loc(*q) for q in b['p']];p,q=max(((p,q) for p,q in zip(range(len(ps)),[*range(1,len(ps)),0]) if abs(min(ps[p][0],ps[q][0])-x)<.2),key=lambda t:abs(ps[t[0]][0]-ps[t[1]][0]));A,B_=b['p'][p],b['p'][q];a=math.atan2(B_[1]-A[1],B_[0]-A[0]);v=[-math.sin(a)*x_+math.cos(a)*y_ for x_,y_ in b['p']];b['r']=[dict(p=b['p'],eave=b['lo']+e,ridge=b['lo']+g,a=a,m=(min(v)+max(v))/2,half=(max(v)-min(v))/2)]
BY_={b['id']:b for b in W['b']}
cutroof(1131045243,7.6,(7.0,),(6.3,8.0));cutroof(1131045209,-5.3,(4.75,),(4.75,7.4));WIDE[0].extend([(-49.5,-29.5,'mouth'),(-202,-172,'refuges')]);NOCHIM|={1133304833,1131001161,1131045243}
MOUTH=[(-49.5,-3),(-29.5,-3),(-28.6,6),(-26,11.5),(-24.3,15),(-30.3,18),(-34,15.6),(-38,14.2),(-42,14.4),(-46.3,17),(-52,17),(-50.4,9),(-49.6,4)];FORE=[(71.8,-33.5),(92,-43),(89,-20),(84,-14),(79.2,-14.5)];COOP_K=[(-29.75,4.5),(-29.75,5),(-29.6,5.8),(-29.25,6.6),(-28.75,7.6),(-28.1,8.8),(-27.4,10),(-26.8,11.2),(-25.5,13.9),(-24.74,15.81)];COOP_W=lambda y:-26.3+(y-1.9)*.2624   # the paved corner beside the Co-op: its kerb, and the wall behind it
OPEN_.append(MOUTH);OPEN_.append(FORE);OPEN_.append([(-205,-44),(-170,-37),(-170,-29),(-190,-26),(-199,-19),(-208,-24)])   # the wide mouth of Elliot Street and Mellor Street, and the Athens Way junction
roof(1131184928,5.6,7.6,-26.3);roof(1156162658,8.9,9.3)
b_=BY_[1131131480];m1,m2=[9.785,-78.37],[7.0,-88.3];p_=b_['p'];b_['r']=[dict(p=q,eave=b_['lo']+7.1,ridge=b_['lo']+9.5,a=1.3,m=0,half=2.5) for q in ([m1,p_[4],p_[5],p_[6],m2],[m1,m2,p_[0],p_[1],p_[2],p_[3]])]   # two white gables side by side
qu=lambda x,n,m='quoin',d=1:[do(box,m,min(x,x+d*(.42 if i%2 else .28)),max(x,x+d*(.42 if i%2 else .28)),-.03,.02,.05+i*.34,.36+i*.34) for i in range(n)]   # corner stones
def F(i,x,m,*el,**k): FR[(i,x)]=(m,[(q[0],q[1],{**q[2],'sur':'white','sw':.06}) if q[0] in('win','awin') and not q[2].get('sur') else q for q in el],k)   # a bare opening still needs an edge
globe=lambda x,z,r=.24,c='white':do(lambda:[quad(random.choice((c,c,'leafy')),[p+a,p+b,p-a,p-b]) for _ in range(70) for p,a,b in [ball_(x,-.42,z,r)]])
def ball_(x,y,z,r):
    v=lambda s:Vector([random.gauss(0,1) for _ in range(3)]).normalized()*s
    return Vector((x,y,z))+v(r),v(.06),v(.06)
pole=lambda x:do(tube,'white',(x,-.22,1.5),(x,-.22,2.3),.05,10)
drain=lambda x,h:do(tube,'black',(x,-.09,.05),(x,-.09,h),.045,8)
# ------------------------------------------------------------------ north side, west to east
F(1131027875,-150.9,'buff',W1(1.0,1.75,3.7,4.7,1,'quoin'),W1(3.1,3.85,3.7,4.7,1,'quoin'),do(sign,.1,4.9,2.6,3.2,'postred'),do(words,'GMX',2.6,4.6,2.6,3.2,'paper',y=-.16),SH(.2,4.8,2.55,'postred',[('w',.3,2.9),('d',2.9,3.9),('w',3.9,4.7)],riser=.6))
F(1131027876,-145.9,'buff',W1(1.4,2.1,3.7,4.7,1,'quoin'),DR(.5,1.35,.1,2.2,'wframe','quoin'),W1(2.2,3.7,.95,2.3,2,'quoin','wframe',.3,bars=1),do(sign,.1,1.8,2.55,3.05,'bgreen','OWL','goldp','georgiab.ttf'),do(proj,3.9,3.6,4.3,.8,'paper','OBE','dgrey'))
F(1131027877,-141.4,'dark',W1(.7,1.4,3.7,4.7,1,'quoin'),W1(2.5,3.2,3.7,4.7,1,'quoin'),do(sign,.05,4.05,2.55,3.15,'blackp','GOOD FELLAS BARBER','paper'),SH(.1,4.0,2.5,'blackp',[('w',.2,2.5),('d',2.5,3.5),('p',3.5,3.95)],stock=None,riser=.5),pole(.12),pole(3.85))
F(1131027878,-137.3,'buff',W1(1.5,2.3,3.7,4.7,1,'quoin'),do(sign,.05,3.95,2.55,3.1,'navy','TECHNIQUES','lgrey','trebuc.ttf',k=.45),SH(.1,3.9,2.5,'navy',[('w',.2,2.6),('d',2.7,3.7)],riser=.55),do(proj,.15,3.2,4.3,.5,'sky','P','paper'))
F(1131027879,-133.3,'buff',*[W1(x,x+.8,3.75,4.7,1,'quoin') for x in (.8,5.9,8.4)],do(sign,2.4,5.2,3.7,4.65,'paper',"APOLLO'S CUCINA",'bluef',sub='GREEK TAKEOUT',d=.05),do(words,"APOLLO'S",.9,4.6,2.62,3.3,'lees','georgiab.ttf',.8,-.05),DR(.6,1.5,.1,2.25,'wframe','quoin',True),W1(2.3,4.1,.85,2.35,2,'quoin','wframe',.3,lit=True),
  do(sign,4.95,9.9,2.65,3.25,'cream'),*[do(disc,'cream',5.2+i*.41,2.65,0,.2,-.16,180,360,8) for i in range(12)],do(words,"APOLLO'S",6.0,8.8,2.68,3.22,'bluef','georgiab.ttf',.8,-.16),SH(5.0,9.8,2.6,'cream',[('p',5.0,5.25),('w',5.25,6.9),('d',6.9,7.9),('w',7.9,9.55),('p',9.55,9.8)],stock=None,riser=.6,rm='bluef'),globe(4.75,2.9,.28,'purple'))
F(1131045209,-115.1,'brick',SH(.35,4.55,2.55,'wframe',[('w',.45,3.2),('d',3.3,4.4)],stock=None,riser=.7,rm='white'),do(sign,.02,4.85,2.75,3.6,'paper',"SELWYN'S",'sky','georgiab.ttf',sub='ENGLISH FISH & CHIPS'),do(sign,.3,4.6,2.55,2.74,'blackp','TEL: 0161 652 2499',k=.7),*[do(box,'blackp' if i%2 else 'white',x,x+.3,-.05,.0,.05+i*.25,.3+i*.25) for x in (.02,4.55) for i in range(10)],*[do(box,'white',x,x+.3,-.06,0,3.65,4.5) for x in (.02,2.2,4.55)])
F(1131045209,(-115.6,-3.5),'paintw',W1(5.0,6.3,1.2,2.3,1,'white','wframe',.3),do(box,'brick',8.95,14.4,-.06,0,-1.5,.7),do(box,'brick',9.25,14.1,-.05,0,3.6,4.72),do(box,'white',14.05,14.4,-.07,0,3.6,4.78),do(box,'white',8.95,9.25,-.07,0,3.6,4.78),*[do(box,'lgrey',9.3,14.05,-.012,0,.9+i*.21,.92+i*.21) for i in range(9)],
  *[do(box,'blackp' if i%2 else 'white',x,x+.36,-.08,0,.7+i*.23,.93+i*.23) for x in (8.95,11.4,14.03) for i in range(9)],do(sign,9.1,14.1,2.78,3.6,'paper',"SELWYN'S",'sky','georgiab.ttf',sub='ENGLISH FISH & CHIPS'),W1(9.65,11.05,1.0,2.3,1,'white','wframe',.35),do(box,'lgrey',12.15,13.65,-.05,0,1.15,2.6),*[do(words,s,12.2,13.6,z,z+.46,'lees','georgiab.ttf',.72,-.06) for s,z in (('FISH',2.1),('&',1.64),('CHIPS',1.18))],do(proj,8.6,2.9,3.9,.8,'paper',"SELWYN'S",'lees'))
F(1131045210,-110.3,'render',do(sign,.05,4.55,2.65,3.55,'navy'),do(words,'LEES',.12,2.3,2.7,3.5,'bryell','trebucbd.ttf',.95,-.16),do(words,'Convenience',2.3,4.5,3.08,3.5,'bryell','trebucbi.ttf',.95,-.16),do(words,'Store',2.3,4.5,2.7,3.1,'bryell','trebucbi.ttf',.95,-.16),SH(.2,4.4,2.65,'blackp',[('w',.3,2.9),('d',3.0,4.2)],riser=.35))
F(1131045211,-105.7,'render',SH(.35,4.25,2.55,'blackp',[('w',.45,3.0),('d',3.1,4.1)],riser=.7,rm='brick'),*[do(box,'white',x,x+.3,-.07,0,.05,3.4) for x in (.02,4.25)],do(sign,.05,4.55,2.95,3.5,'paper','WINDSOR MEATS','postred'),*[do(awning,.35+i*.325,.35+(i+1)*.325,2.9,1.1,'postred' if i%2 else 'white') for i in range(12)])
F(1131045212,-101.1,'dark',W1(1.6,2.7,4.6,6.1,1,'quoin'),W1(1.8,2.5,6.9,8.0,1,'quoin'),do(sign,.05,4.75,2.85,3.6,'blackp'),do(disc,'cgreen',.6,3.22,.13,.24,-.165),do(words,'GOURMET E-LIQUID',.95,4.7,2.85,3.6,'paper',y=-.16),SH(.1,4.7,2.8,'blackp',[('w',.2,3.1),('d',3.2,4.3),('p',4.3,4.65)],riser=.45),*[do(box,c,a,b,.0,.04,z,z+.6) for c,a,b,z in (('cgreen',.4,1.1,.7),('orange',1.2,1.7,.7),('purple',1.9,2.8,.7))],do(proj,.3,3.8,4.5,.7,'cgreen','G'),do(sign,2.95,4.1,4.4,4.8,'paper','VAPORESSO','blackp'),*qu(4.95,24,'brickp',-1))
F(1131045214,-96.4,'paintc',*[W1(x+o,x+o+.6,z,z+1.5,1,None,'wframe',.4) for z in (3.9,6.4) for x in (.7,2.8,4.9,7.0) for o in (0,.72)],SH(.4,3.9,2.7,'blackp',[('w',.4,2.7),('d',2.7,3.9)],stock=None,riser=.3,rm='render'),W1(4.7,6.2,.9,2.5,1,None,'blackp',0,lit=True),DR(7.0,8.0,.1,2.4,'blackp',None,True))
F(1131045214,(-87.8,2.1),'brick',do(box,'cream',0,14.2,-.03,0,-.2,3.1),drain(6.5,8))
F(1131045232,-81.7,'brick',*[W1(x,x+.62,4.35,5.6,1,'white','wframe',.45,sw=.07) for x in (1.2,1.95,4.2,4.95)],do(sign,.6,6.4,3.3,4.05,'spicen'),*[do(words,s,a+o,b+o,3.34-o,4.02-o,m,'georgiab.ttf',.7,y) for m,o,y in (('postred',.035,-.16),('paper',0,-.172)) for s,a,b in (('LEES',.65,2.1),('SPICE',2.1,3.9),('LOUNGE',3.9,6.35))],W1(1.1,4.0,1.1,2.6,3,'white','wframe',.35,lit=True),do(quad,'white',[(1.0,-.05,2.65),(4.1,-.05,2.65),(3.5,-.05,2.95),(2.55,-.05,3.1),(1.6,-.05,2.95)]),DR(5.0,5.95,.1,2.35,'blackp','white',True),do(box,'white',6.9,9.6,-.04,0,2.6,3.5),W1(7.3,8.9,.95,2.2,2,'lintel','wframe',.3))
F(1131045231,-71.7,'brick',do(sign,1.3,3.6,4.2,5.4,'paper',d=.06),do(quad,'bluef',[(1.45,-.075,4.8),(2.45,-.075,4.3),(3.45,-.075,4.8),(2.45,-.075,5.3)]),do(words,'VP',1.9,3.0,4.55,5.05,'paper','trebucbd.ttf',.9,-.085),do(sign,.15,4.4,2.95,3.65,'lgrey'),do(quad,'bluef',[(.3,-.16,3.3),(.75,-.16,3.05),(1.2,-.16,3.3),(.75,-.16,3.55)]),do(words,'Village Pizza',1.3,4.3,2.98,3.62,'bluef',y=-.16,k=.75),SH(.3,4.2,2.9,'blackp',[('w',.4,2.8),('d',2.9,4.0)],stock=None,riser=.5),drain(4.75,6.2))
F(1131045243,-64.3,'dark',*[W1(x,x+.95,4.7,5.95,1,'cream','wframe',.4) for x in (1.4,3.3,5.6)],do(sign,.05,9.9,3.55,4.15,'navy'),do(words,'northwood',3.2,6.6,3.55,4.15,'paper','trebucbd.ttf',.8,-.16),do(sign,7.0,9.5,4.6,5.9,'paper','LANDLORDS','postred',d=.05,k=.4),W1(1.0,3.0,.8,2.9,2,'cream','wframe',.3,lit=True),DR(4.2,5.2,.1,2.6,'blackp','cream',True),W1(6.3,8.7,.8,2.9,2,'cream','wframe',.3,lit=True))
F(1131045243,(-54.3,3.0),'dark',do(sign,.02,9.15,3.45,4.15,'navy'),do(words,'northwood',2.8,6.4,3.45,4.15,'paper','trebucbd.ttf',.85,-.16),do(sign,.12,3.5,4.6,6.0,'paper',d=.05),*[do(words,s,.2,3.4,a,b,'maroon','trebucbd.ttf',.95,-.065) for s,a,b in (('LANDLORDS!',5.5,5.92),('GUARANTEED RENT',5.12,5.45),('52 WEEKS A YEAR!',4.78,5.1))],W1(3.75,4.9,4.75,6.0,1,'cream','wframe',.4),W1(6.2,7.2,4.75,6.0,1,'cream','wframe',.4),
  W1(.8,2.65,.85,2.9,2,'cream','wframe',.3,lit=True),W1(3.4,5.25,.85,2.9,2,'cream','wframe',.3,lit=True),DR(6.25,7.55,.1,2.6,'wframe','cream',True))
F(1131045243,(-55.1,12.1),'paintc',W1(1.4,2.3,3.4,4.6,1,'white','wframe',.4),W1(5.2,6.1,3.4,4.6,1,'white','wframe',.4),W1(4.8,6.4,1.0,2.3,2,'white','wframe',.3),DR(2.0,2.9,.1,2.2,'wframe','white'))
F(1131184928,-26.3,'dark',W1(2.5,3.6,3.55,4.8,1,'lintel'),do(sign,.4,4.5,2.55,3.2,'paper'),do(disc,'postred',.9,2.88,.1,.2,-.165),do(disc,'lilac',1.2,2.88,.1,.2,-.165),W1(2.2,3.9,.85,2.35,2,'white','wframe',.3,lit=True),DR(.7,1.55,.1,2.2,'wframe','white',True),*qu(.0,8,'white'))
F(1131184929,-21.4,'dark',W1(1.6,2.8,3.5,4.8,1,'maroon'),do(sign,.1,4.4,2.55,3.2,'maroon','High Street Hair','paper','georgiai.ttf'),W1(1.9,3.9,.8,2.4,2,'maroon','wframe',.3,lit=True),DR(.5,1.35,.1,2.25,'wframe','maroon',True))
F(1131184930,-16.8,'dark',W1(1.0,2.1,3.5,4.8,1,'cream'),do(sign,.05,3.45,2.5,3.15,'paper','MARSHALL ERROCK','cgreen',sub='CONSTRUCTION LTD'),DR(.55,1.45,.1,2.25,'blackp',None),W1(2.05,3.0,.9,2.3,1,'cream','wframe',.3,lit=True),*[do(box,'cgreen' if i%2 else 'white',a,a+.28,-.04,.0,.05+i*.27,.32+i*.27) for a in (.2,1.5) for i in range(9)])
F(1131184931,-13.3,'dark',W1(1.4,2.5,3.5,4.8,1,'cream','brown',.4),do(sign,.05,4.05,2.6,3.1,'paper'),do(words,'Oldham Blood Service',.4,3.1,2.6,3.1,'teald',y=-.16),do(sign,3.3,3.95,2.68,3.02,'bluef','NHS','paper',d=.17),W1(1.9,3.4,.7,2.45,1,'cream','brown',0,lit=True),DR(.5,1.35,.1,2.35,'brown','cream',True))
F(1131184931,(-8.4,6.2),'dark',do(sign,.05,3.7,2.6,3.1,'paper'),do(words,'Oldham Blood Service',.4,2.8,2.6,3.1,'teald',y=-.16),do(sign,2.95,3.6,2.68,3.02,'bluef','NHS','paper',d=.17),W1(1.3,2.5,3.5,4.8,1,'cream','brown',.4),W1(6.8,7.8,1.0,2.3,2,'cream','brown',0),W1(6.8,7.8,3.5,4.6,2,'cream','brown',0))
bands=lambda L:[do(box,'white',0,L,-.07,0,z,z+.22) for z in (.55,3.15,6.05,8.75)]
pair=lambda x,z,h:[W1(x,x+.72,z,z+h,1,'white','wframe',.45,sw=.1),W1(x+.86,x+1.58,z,z+h,1,'white','wframe',.45,sw=.1)]
F(1131184939,(3.3,-.9),'brick',*bands(10.4),*[q for z,h in ((3.75,1.7),(6.6,1.6)) for x in (.7,7.6) for q in pair(x,z,h)],*[W1(4.6,5.5,z,z+1.6,1,'white') for z in (3.8,6.6)],*pair(.7,1.0,1.7),*pair(7.6,1.0,1.7),DR(4.5,5.5,.1,2.3,'blackp','white',False,True),*[do(hedge,x,x+1.6,.2,.82,.25) for x in (.7,7.6)])
F(1131184939,(.8,4.7),'brick',*bands(6.4),*[q for z,h in ((1.0,1.7),(3.75,1.7),(6.6,1.6)) for q in pair(2.4,z,h)])
F(1131184940,7.6,'brick',W1(2.2,3.3,4.3,5.8,1,'lintel'),do(sign,.6,5.2,2.75,3.4,'paper','The Letting Centre','navy'),W1(2.4,4.9,.8,2.6,3,'white','wframe',.3,lit=True),DR(.9,1.8,.1,2.3,'blackp','white',True))
F(1131184941,13.2,'dgrey',W1(2.0,3.1,4.6,6.0,1,'white'),do(sign,.05,5.55,3.0,3.95,'mint','DELE','dgrey','trebuc.ttf',sub='COFFEE HOUSE',k=.8),SH(.15,5.4,2.95,'teald',[('p',.15,.4),('w',.4,2.9),('d',2.9,3.9),('w',3.9,5.2)],stock=None,riser=.5))
F(1131184942,18.6,'paintc',W1(1.0,1.9,4.3,5.7,1,None),W1(3.6,4.5,4.3,5.7,1,None),do(sign,.1,1.9,2.8,3.5,'blackp','LTH'),do(sign,1.95,5.4,2.8,3.5,'cream','Hope & BLOOM','dgrey','georgiai.ttf'),SH(.15,5.4,2.75,'wframe',[('d',.2,1.1),('p',1.1,1.9),('w',1.9,4.2),('d',4.2,5.2)],riser=.55),*[do(tub,x,-.5,.35,.2,'wood',['white','lilac','postred']) for x in (2.3,3.0,3.7)])
F(1131184943,24.1,'paintw',W1(1.1,2.1,4.3,5.6,1,None,'blackp'),do(sign,.05,3.2,2.75,3.45,'blackp','FREEMAN','cgreen',sub='ACCOUNTANCY'),SH(.1,3.15,2.7,'blackp',[('w',.15,2.0),('d',2.05,3.05)],stock=None,riser=.5))
F(1131184944,27.3,'paintw',W1(1.1,2.0,4.3,5.6,1,None,'blackp'),do(sign,.05,4.35,2.8,3.4,'postred','LUCKY FORTUNE','yell'),SH(.1,4.3,2.45,'bluef',[('w',.2,2.9),('d',2.95,4.0)],stock=None,riser=.7),do(awning,.05,4.35,2.8,.5,'bluef',drop=.2),do(proj,.7,3.6,4.3,.9,'postred','LUCKY','yell'),do(banner,4.2,4.1,6.0,.7,'teald','paper'))
F(1131184945,31.4,'dark',*[W1(x,x+1.0,4.4,5.9,1,'cream','brown',.4) for x in (1.2,4.0,7.6,10.2)],do(sign,.3,3.8,3.2,3.85,'cgreen',"Riley's Vets Oldham",'paper',d=.06),W1(1.2,2.5,1.0,2.6,2,'cream','brown',.3,lit=True),do(sign,2.9,4.3,1.5,2.6,'cgreen',"Riley's Vets",'paper',sub='Oldham',d=.06,k=.5),DR(5.6,6.6,.15,2.5,'cream','cream',True),do(box,'cream',5.2,7.0,-.25,0,2.75,2.95),do(quad,'cream',[(5.1,-.22,2.95),(7.1,-.22,2.95),(6.1,-.22,3.45)]),*[W1(x,x+1.1,1.0,2.6,1,'cream','brown',.3,lit=True) for x in (7.6,10.2)],do(proj,11.6,3.5,4.4,.8,'cgreen',"Riley's"))
F(1131184946,44.3,'brick',W1(1.0,2.0,3.9,5.1),W1(3.2,4.2,3.9,5.1),W1(1.0,2.0,1.0,2.4),DR(3.2,4.1,.1,2.2,'blackp','lintel'))
F(1131184946,(45.4,-9.2),'brick',do(sign,1.6,5.6,3.0,4.0,'cgreen',"Riley's Vets",'paper',sub='WE ARE NOW OPEN',d=.05))
F(1131184947,48.5,'brick',*[W1(x,x+.95,z,z+1.5,1,'lintel') for z in (4.2,6.7) for x in (.9,3.8,6.7)],do(sign,.05,8.4,2.85,3.6,'navy'),do(disc,'lilac',.75,3.2,0,.22,-.165),do(words,"Dr Kershaw's Hospice",1.2,6.6,2.9,3.55,'paper',y=-.16,k=.7),SH(.2,8.3,2.8,'mgrey',[('w',.3,3.3),('d',3.4,4.6),('w',4.7,8.1)],riser=.5))
F(1131184948,56.6,'paintc',W1(.9,1.9,4.2,5.5,1,None),W1(3.7,4.7,4.2,5.5,1,None),do(sign,.05,5.5,2.8,3.5,'navy'),do(words,'William',.5,2.9,2.8,3.5,'goldp','georgiab.ttf',.8,-.16),do(words,'HILL',2.9,4.8,2.8,3.5,'paper','trebucbd.ttf',.75,-.16),SH(.1,5.45,2.75,'navy',[('w',.2,3.6),('d',3.7,5.2)],stock=None,riser=.6,rm='white'))
F(1131184949,62.2,'paintc',W1(1.2,2.2,4.1,5.4,1,None,'blackp'),W1(4.0,5.0,4.1,5.4,1,None,'blackp'),DR(.8,1.9,.05,2.3,'blackp',None,False,True),AW(3.4,4.9,.9,2.4,'lgrey','blackp',sw=.1),do(sign,.4,2.6,3.0,3.45,'yell','Premier','purple',d=.05))
F(1131184949,(69.9,-20.4),'paintc',do(sign,.5,4.0,2.9,3.6,'blackp','the edge','paper','trebuc.ttf'),do(sign,4.4,6.6,2.9,3.6,'yell','Premier','purple',d=.05),W1(1.0,3.0,.8,2.4,2,None,'blackp',0),W1(1.2,2.2,4.1,5.4,1,None,'blackp'),W1(5.2,6.2,4.1,5.4,1,None,'blackp'))
# the Red Lion looks west down the street
F(1133304833,(87.9,-29.4),'paintw',*[W1(a,b,4.25,5.75,n,'blackp','wframe',.5,bars=1,sw=.05) for a,b,n in ((2.0,4.4,3),(12.4,14.8,3))],W1(7.9,9.0,4.4,5.8,2,'blackp','wframe',.5,sw=.05),*[W1(a,b,6.75,7.65,n,'blackp','wframe',0,bars=1,sw=.05) for a,b,n in ((2.0,4.4,3),(12.4,14.8,3))],W1(7.9,9.0,6.7,7.6,2,'blackp','wframe',0,sw=.05),*[do(box,'blackp',a-.25,b+.25,-.05,0,z,z+.32) for a,b in ((2.0,4.4),(7.9,9.0),(12.4,14.8)) for z in (5.8,3.85)],
  *[W1(a,b,1.15,2.65,3,'blackp','wframe',.35,sw=.05,lit=True) for a,b in ((2.0,4.6),(12.2,14.8))],AW(7.95,8.95,.1,2.1,'white','blackp',lit=False),do(sign,.6,6.6,2.95,3.6,'maroon','Your Friendly Community Local','goldp','georgiaz.ttf',d=.08,k=.8),do(sign,10.3,16.3,2.95,3.6,'maroon','THE RED LION','goldp','georgiab.ttf',d=.08),
  *[do(box,'blackp',x-.13,x+.13,-1.3,-1.05,0,2.5) for x in (7.3,9.6)],do(box,'blackp',7.0,9.9,-1.4,0,2.5,2.72),do(quad,'blackp',[(6.95,-1.36,2.72),(9.95,-1.36,2.72),(8.45,-1.36,3.85)]),*[do(box,'timb',x-.06,x+.06,-1.42,-1.36,2.72,2.72+h) for x,h in ((7.7,.5),(8.45,1.0),(9.2,.5))],*[do(quad,'slate',[(a,-1.6,2.66),(8.45,-1.6,3.95),(8.45,0,3.95),(a,0,2.66)][::q]) for a,q in ((6.75,1),(10.15,-1))],
  do(box,'blackp',0,16.8,-.05,0,-1.0,.7),*[globe(x,2.6,.28,c) for x,c in ((6.75,'postred'),(10.2,'postred'))],*[do(lantern,x,2.0) for x in (6.95,9.95)],*qu(0,24,'blackp'),*qu(16.88,24,'blackp',-1),do(lambda:[tube('yell',(x,-3.0,-.1),(x,-3.0,.95),.07,8) for x in (13.0,14.8)]),apron=2.5)
F(1133304833,86.0,'paintw',do(box,'blackp',0,10.5,-.05,0,-.5,.6),*qu(0,24,'blackp'))
F(1147478119,103.2,'paintw',DR(1.2,2.0,.1,2.1,'postred','white'))
for i_,x_,L_ in ((1147478121,112.2,4.8),(1147478122,117,3.8),(1147478125,124,3.9)): F(i_,x_,'dark',W1(L_-1.6,L_-.6,3.4,4.6,1,'cream'),W1(L_-1.9,L_-.5,.9,2.2,2,'cream'),DR(.5,1.35,.1,2.15,'bgreen' if i_%2 else 'navy','cream'))
# ------------------------------------------------------------------ south side, west to east (openings run from the east end)
F(1131001186,-155.1,'buff',W1(1.0,1.9,3.5,4.8,1,'cream'),W1(2.7,3.6,3.5,4.8,1,'cream'),W1(.9,2.1,.9,2.3,2,'cream'),DR(2.9,3.75,.1,2.2,'wframe','white'),do(quad,'white',[(2.5,-.1,2.45),(4.1,-.1,2.45),(3.3,-.1,2.95)]))
F(1131001185,-150.7,'buff',W1(1.3,2.2,3.5,4.8,1,'cream'),W1(.6,1.8,.9,2.3,2,'cream'),DR(2.4,3.2,.1,2.2,'navy','cream'))
F(1131001184,-147,'buff',W1(.9,1.8,3.7,5.0,1,'cream'),W1(3.0,3.9,3.7,5.0,1,'cream'),do(sign,.05,4.8,2.65,3.25,'blackp','HARMONY DENTAL SPA','paper','trebuc.ttf'),SH(.1,4.75,2.6,'blackp',[('w',.2,3.3),('d',3.4,4.5)],stock=None,riser=.5))
F(1131001183,-142.1,'brick',W1(1.0,1.9,3.9,5.2),W1(3.5,4.4,3.9,5.2),do(sign,.05,5.3,2.65,3.3,'paper','LEES POST OFFICE','postred'),SH(.1,5.3,2.6,'postred',[('w',.2,3.0),('d',3.0,4.0),('w',4.0,5.2)],riser=.6),do(proj,.3,3.5,4.1,1.0,'postred','Post Office','yell'),do(tube,'postred',(5.0,-1.9,0),(5.0,-1.9,1.45),.24,14),do(tube,'postred',(5.0,-1.9,1.45),(5.0,-1.9,1.55),.28,14))
F(1131001182,-136.7,'brick',W1(1.8,2.8,3.8,5.1),DR(3.2,4.0,.1,2.2,'wframe','white',True,True),W1(.8,2.3,.9,2.4,2,'white','wframe',.3))
F(1131001181,-132.2,'brick',W1(1.0,1.9,3.8,5.1),W1(3.2,4.1,3.8,5.1),do(sign,.1,5.0,2.65,3.25,'sky'),SH(.2,4.9,2.6,'lgrey',[('w',.3,3.4),('d',3.5,4.7)],riser=.55))
F(1131001161,-105.7,'dark',*[W1(x,x+1.0,4.3,6.2,1,'quoin','wframe',.4) for x in (1.3,4.7,8.0)],do(sign,.05,10.2,3.1,3.75,'blackp','Addisons','paper','georgiab.ttf'),*[do(box,'quoin',x,x+.35,-.06,0,.05,3.05) for x in (.05,3.3,6.6,9.95)],SH(.45,3.25,3.0,'dgrey',[('w',.45,3.25)],stock='cards',riser=.6,rm='dark'),SH(3.7,6.55,3.0,'dgrey',[('d',3.8,4.9),('w',4.95,6.5)],stock='cards',riser=.6,rm='dark'),SH(7.0,9.9,3.0,'dgrey',[('w',7.0,9.9)],stock='cards',riser=.6,rm='dark'))
F(1131001161,(-105.3,-25.7),'dark',do(box,'blackp',1.5,2.2,-.03,0,-.3,1.5),do(sign,1.0,3.3,2.7,6.1,'paper',d=.06),do(box,'postred',1.0,3.3,-.075,0,5.95,6.1),do(box,'postred',1.0,3.3,-.075,0,2.7,2.87),do(words,'Addisons',1.05,3.25,5.4,5.9,'postred','georgiab.ttf',.9,-.07),do(disc,'blackp',2.15,4.75,0,.56,-.07),do(disc,'paper',2.15,4.98,0,.14,-.08),do(quad,'paper',[(1.93,-.08,4.4),(2.37,-.08,4.4),(2.27,-.08,4.84),(2.03,-.08,4.84)]),*[do(box,'mgrey',1.25+.1*(i%2),3.05-.1*(i%2),-.066,0,3.1+i*.17,3.14+i*.17) for i in range(6)])
F(1131001161,(-102.7,-30.4),'dark',W1(1.6,3.0,3.9,5.1,1,'quoin','wframe',.35),W1(1.6,3.0,1.2,2.5,1,'quoin','wframe',.35))
F(1131131472,-83.5,'dark',W1(1.8,2.8,4.7,5.9,1,'lintel'),W1(5.6,6.6,4.7,5.9,1,'lintel'),do(sign,.05,8.85,3.3,4.1,'paper'),do(words,'Lees',1.7,3.3,3.3,4.1,'dgrey',y=-.16),do(words,'Mini Market',3.3,7.4,3.3,4.1,'postred',y=-.16),SH(.3,8.6,3.2,'wframe',[('w',.4,3.4),('d',3.5,4.7),('w',4.8,8.5)],riser=.8,rm='blackp'))
F(1131131472,(-82.9,-23.4),'dark',do(sign,6.3,9.95,3.3,4.1,'paper'),do(words,'Lees',6.4,7.4,3.3,4.1,'dgrey',y=-.16),do(words,'Mini Market',7.4,9.9,3.3,4.1,'postred',y=-.16),W1(7.3,9.2,1.2,2.9,2,'lintel','wframe',.3),W1(3.0,4.0,3.9,5.1))
F(1131131473,-74.6,'dark',W1(1.2,2.1,4.3,5.5),do(sign,.05,3.4,2.8,3.4,'maroon','LEES TANDOORI','goldp','georgiab.ttf'),SH(.1,3.35,2.75,'maroon',[('w',.2,2.1),('d',2.2,3.2)],stock=None,riser=.55))
F(1131131474,-71.1,'dark',W1(1.2,2.1,4.3,5.5),do(sign,.05,3.5,2.8,3.4,'blackp',"LEE'S",'paper',sub='BARBERS'),SH(.1,3.5,2.75,'blackp',[('w',.2,2.2),('d',2.3,3.3)],stock=None,riser=.5),do(proj,.2,3.6,4.2,.6,'blackp','LEE’S'),pole(3.45))
F(1131131475,-67.5,'buff',W1(1.0,1.9,4.2,5.4,1,'quoin'),W1(4.0,4.9,4.2,5.4,1,'quoin'),do(sign,.05,6.2,2.8,3.45,'cream','L.A. FLORIST','bgreen','georgiab.ttf'),SH(.15,6.1,2.75,'bgreen',[('w',.2,2.6),('d',2.7,3.7),('w',3.8,6.0)],riser=.45),*[do(tub,x,-.55,h,.22,'wood',['postred','yell','white','lilac']) for x,h in ((.5,.35),(1.1,.55),(1.7,.35),(4.2,.35),(4.8,.55),(5.4,.35))])
arches=[1.0,4.7,8.4,12.1,15.8,19.5,22.9]
F(1131131476,-61.2,'brick',do(box,'stoneb',0,26.1,-.12,0,4.35,4.75),do(box,'stoneb',0,26.1,-.12,0,8.0,8.25),do(box,'stoneb',0,26.1,-.18,0,12.1,12.5),
  *[W1(x+o,x+o+.95,5.3,7.4,1,'stoneb','wframe',.5,sw=.14) for x in arches for o in (.25,1.5)],*[W1(x+o,x+o+.95,9.1,11.3,1,'stoneb','wframe',.5,sw=.14) for x in arches for o in (.25,1.5)],
  *[SH(x,x+2.7,3.3,'timb' if i<4 else 'blackp',[('w',x,x+1.5),('d',x+1.55,x+2.65)] if i in(1,3) else [('w',x,x+2.7)] if i<4 else [('s',x,x+2.7)],stock=None,riser=.45) for i,x in enumerate(arches)],
  *[do(disc,'stoneb',x+1.35,3.3,1.36,1.75,-.1,0,180,16,.55) for x in arches],*[do(disc,'timb' if i<4 else 'blackp',x+1.35,3.3,0,1.36,-.05,0,180,16,.55) for i,x in enumerate(arches)],*[do(box,'stoneb',x-.45,x-.04,-.1,0,.05,3.35) for x in arches],
  *[do(words,s,x+.35,x+2.35,3.36,3.86,'paper','georgiab.ttf',.7,-.06) for x,s in ((1.0,'SOCIETY'),(8.4,'SOCIETY'))],do(words,'BY WHITTLES',5.0,7.1,3.36,3.76,'paper','georgiab.ttf',.7,-.06),do(words,'LIVE MUSIC BY NIGHT',12.3,14.6,3.36,3.7,'paper','trebucbd.ttf',.7,-.06),*[globe(x,3.1,.27) for x in (4.2,7.95,11.65)],
  do(sign,14.6,21.6,8.35,9.0,'bluef','BODYMATTERS GYM + FITNESS','paper',d=.05),*[do(sign,a,b,z,z+.6,'paper',s,c,d=.05) for a,b,z,s,c in ((22.3,23.6,4.2,'22','dgrey'),(24.0,25.6,4.2,'cia','postred'))])
F(1131131477,-34.8,'brickp',W1(1.2,2.2,3.5,4.6),W1(5.0,6.0,3.5,4.6),do(sign,.8,5.8,2.6,3.2,'navy','Lees Dental Centre'),W1(1.0,3.0,.8,2.4,2,'white','wframe',.3,lit=True),W1(3.7,5.4,.8,2.4,2,'white','wframe',.3,lit=True),DR(6.3,7.2,.1,2.25,'wframe','white'))
F(1131131478,-27.1,'dark',W1(1.0,1.9,3.5,4.7,1,'lintel'),W1(2.9,3.8,3.5,4.7,1,'lintel'),do(sign,1.3,3.7,2.55,3.2,'paper','plan4life','purple','trebuc.ttf',k=.8),W1(.5,1.5,.9,2.3,1,'lintel','wframe',.4,lit=True),DR(1.95,2.8,.1,2.25,'mgrey','lintel'),W1(3.2,4.2,.9,2.3,1,'lintel','wframe',.4,lit=True),do(proj,4.3,3.4,3.9,.8,'lgrey','plan4','dgrey'))
F(1131131479,-22.5,'dark',W1(1.0,1.9,3.5,4.7,1,'lintel'),W1(2.7,3.6,3.5,4.7,1,'lintel'),W1(1.6,3.4,.9,2.4,2,'lintel','wframe',.3),DR(.3,1.1,.1,2.2,'wframe','lintel'),do(proj,.5,3.3,4.0,.7,'navy','78'))
F(1131131480,-17.9,'white',*[W1(x,x+.95,4.0,5.5,1,None,'blackp',.4,sw=.1) for x in (1.2,3.2,6.1,8.1)],do(sign,5.6,9.4,2.7,3.5,'blackp','Perfect You','paper','georgiai.ttf',sub='Hair & Beauty  0161 627 2332'),do(box,'blackp',0,10.1,-.04,0,-.2,.45),W1(1.0,2.8,.8,2.5,1,'blackp','blackp',0,lit=True,sw=.08),DR(3.4,4.3,.1,2.4,'blackp',None,True),W1(5.7,7.4,.8,2.5,1,'blackp','blackp',0,lit=True,sw=.08),DR(8.0,8.9,.1,2.4,'blackp',None,True),do(box,'postred',1.15,2.65,-.03,.0,1.2,2.2),*[do(quad,'slate',[(a,-.06,h),(b,-.06,g),(b,-.06,g+.22),(a,-.06,h+.22)][::d]) for a,b,h,g,d in ((0,2.55,5.85,8.2,1),(2.55,5.1,8.2,5.85,1),(5.1,7.65,5.85,8.2,1),(7.65,10.2,8.2,5.85,1))])
F(1131131480,(-8.2,-17.2),'white',do(box,'blackp',0,9.9,-.04,0,-.3,.45),drain(5,6))
F(1131131494,3.6,'brick',W1(1.2,2.1,4.3,5.5),do(sign,.02,3.55,2.7,3.4,'blackp','Masuma Express','orange','georgiai.ttf'),SH(.1,3.5,2.65,'blackp',[('w',.15,2.2),('d',2.3,3.4)],stock=None,riser=.5))
F(1131131494,(1.1,-20.0),'cream',do(sign,.6,5.6,2.5,3.2,'blackp','Masuma Express','orange','georgiai.ttf'),*[do(box,c,a,a+1.2,-1.0,-.1,.0,1.2) for a,c in ((1.0,'bgreen'),(2.5,'cgreen'),(4.0,'dgrey'))])
F(1131131496,7.1,'brick',W1(1.0,1.9,4.4,5.9),W1(3.2,4.1,4.4,5.9),do(sign,.05,5.1,2.8,3.5,'dgrey','The velvet hanger','lgrey','georgiai.ttf'),SH(.15,5.0,2.75,'dgrey',[('w',.2,3.3),('s',3.4,4.8)],riser=.6))
F(1131131497,12.2,'brick',W1(1.2,2.2,4.4,5.9),W1(4.3,5.3,4.4,5.9),do(sign,.05,5.4,2.85,3.5,'postred','wild & griffiths','paper','trebucbd.ttf',k=.75),do(box,'white',5.42,6.45,-.12,0,2.85,3.5),SH(.15,6.3,2.8,'bluef',[('w',.2,2.8),('d',2.9,3.9),('w',4.0,5.3),('p',5.4,6.3)],riser=.55))
F(1131131498,18.6,'brick',W1(1.5,2.5,4.4,5.8,1,'lintel','blackp'),do(sign,.1,4.2,2.75,3.3,'dgrey','CHAPTER ONE','paper','georgia.ttf'),SH(.15,4.2,2.7,'dgrey',[('w',.25,2.9),('d',3.0,4.0)],stock=None,riser=.55,rm='brick'),*[globe(x,2.45,.2,'leafy') for x in (.9,1.7,2.5)],*[do(tub,x,-.5,.42,.24,'wood',['white','yell']) for x in (.6,2.6)],do(proj,.2,3.5,4.1,.6,'blackp','ONE'))
F(1131131499,22.8,'dark',W1(1.3,2.2,4.3,5.8,1,'quoin','brown'),W1(4.5,5.4,4.3,5.8,1,'quoin','brown'),do(sign,.1,6.7,2.8,3.4,'blackp'),SH(.2,6.7,2.75,'blackp',[('w',.3,2.8),('d',2.9,3.9),('w',4.0,6.5)],stock=None,riser=.45))
F(1131131500,29.5,'dark',W1(1.4,2.3,4.4,5.8,1,'quoin','dgrey'),W1(4.9,5.8,4.4,5.8,1,'quoin','dgrey'),do(sign,1.9,5.6,3.35,4.05,'mgrey','Assure','paper','trebucbd.ttf',sub='Certification',d=.08),*[AW(x,x+1.0,1.0,2.5,'quoin','dgrey',sw=.12) for x in (2.2,4.2,6.0)],DR(.4,1.35,.1,2.45,'navy','quoin'))
F(1131131500,(36.5,-25.8),'buff',do(sign,.8,3.2,6.2,6.95,'mgrey','Assure','paper','trebucbd.ttf',sub='Certification',d=.08),W1(1.6,2.4,4.2,5.6,1,'quoin','dgrey'),*[AW(x,x+.9,1.0,2.5,'quoin','dgrey',sw=.12) for x in (.55,2.2)])
F(1131131500,(33.8,-30.6),'buff',do(box,'cgreen',.5,1.5,-.08,0,.8,2.2),do(box,'blackp',.65,1.35,-.1,0,1.1,1.6))
F(1152269521,67.5,'render',W1(1.9,2.9,4.1,5.4,1,'quoin'),do(sign,.05,5.2,2.75,3.5,'paper'),do(disc,'cgreen',1.0,3.12,0,.25,-.165),do(words,'D. LOWE DECORATORS',1.4,5.1,2.75,3.5,'dgrey',y=-.16),SH(.15,5.1,2.7,'mgrey',[('d',.2,1.3),('w',1.4,5.0)],stock=None,riser=.6))
F(1152269522,72.0,'render',W1(1.8,2.8,4.1,5.4,1,'quoin'),do(sign,.05,4.6,2.75,3.5,'paper','Rehab','goldp','georgiai.ttf',sub='HAIR & BEAUTY'),SH(.1,4.6,2.7,'dgrey',[('w',.2,3.3),('d',3.4,4.5)],stock=None,riser=.7))
F(1152269523,76.0,'render',W1(1.9,2.9,4.2,5.6,1,'quoin'),do(sign,.05,4.9,2.8,3.5,'paper','REJUVÉ','lilac'),SH(.15,4.9,2.75,'lgrey',[('w',.2,3.5),('d',3.6,4.7)],stock=None,riser=.6,rm='lilac'))
F(1152269524,(81.9,-48.1),'buff',W1(1.9,3.0,4.0,5.4,1,'quoin','wframe',.3),do(sign,.02,4.85,2.75,3.35,'bgreen','SAMANTHA RAVEY & CO','goldp','georgiab.ttf',sub='HAIR & BEAUTY'),SH(.1,4.8,2.7,'dgrey',[('d',.2,1.2),('w',1.3,3.4),('p',3.5,4.75)],stock=None,riser=.6,rm='navy'))
F(1152269525,83.7,'buff',W1(1.2,2.2,4.0,5.3,1,'quoin'),W1(5.0,6.0,4.0,5.3,1,'quoin'),do(sign,.02,7.85,2.75,3.35,'bgreen'),do(words,'Gather',1.0,3.8,2.75,3.35,'paper','georgiab.ttf',.85,-.16),do(words,'G',6.6,7.4,2.75,3.35,'paper','georgiab.ttf',.85,-.16),SH(.1,7.8,2.7,'blackp',[('s',.2,2.6),('d',2.7,3.8),('p',3.8,5.0),('w',5.0,6.6),('p',6.6,7.7)],stock=None,riser=.8))
# ------------------------------------------------------------------ Thomas Street parade
fes=lambda L,z:do(lambda:[box('warm',.3+i*.45,.36+i*.45,-.24,-.18,z-.05-.05*(i%3),z+.03-.05*(i%3)) for i in range(int((L-.4)/.45))])
F(1152269520,(63.3,-37.5),'brickp',W1(.6,2.9,.5,2.5,2,None,'blackp',.35,lit=True),DR(3.4,4.5,.05,2.3,'blackp',None,True),W1(5.0,7.6,.5,2.5,2,None,'blackp',.35,lit=True),do(sign,3.0,5.0,2.5,2.95,'blackp','THE VILLAGE','paper',d=.06),fes(8.2,2.9))
F(1152269520,(58.1,-38.0),'brickp',W1(.6,2.6,.5,2.5,2,None,'blackp',.35,lit=True),W1(3.4,5.4,.5,2.5,2,None,'blackp',.35,lit=True),do(sign,1.4,4.6,2.6,3.1,'blackp','VILLAGE TEA ROOM','paper',d=.06),fes(5.9,3.2))
def unit(i,mid,L,s,c,tc,m='brickp',st='goods'): F(i,mid,m,do(sign,.15,L-.15,2.45,3.0,c,s,tc),SH(.2,L-.2,2.4,'blackp',[('w',.25,L-1.5),('d',L-1.4,L-.3)],stock=st,riser=.5))
unit(1152269519,(56.7,-44.2),6.3,'CHEVEUX','lgrey','dgrey',st=None);unit(1152269518,(55.9,-51.6),4.5,'K9 DESIGN','navy','paper',st=None);unit(1152269517,(51.7,-50.5),4.0,'MEDLOCK MOBILES','sky','paper')
unit(1152269516,(46.8,-48.9),6.4,'THE INDEPENDENT KITCHEN COMPANY','dgrey','paper',st=None);unit(1152269515,(41.4,-55.1),4.9,'THE VILLAGE BAKERY','cream','brown');unit(1152269514,(40.0,-59.5),4.3,'SERENITY HAIR','lilac','paper',st=None)
unit(1152269513,(38.6,-63.9),4.9,'CELEBRATIONS','purple','paper');unit(1152269512,(37.1,-68.3),4.5,'THE TANNING ROOM','orange','paper',st=None);unit(1152269511,(35.7,-72.9),5.0,'PITTER PATTER','sky','paper','brickp','dress');unit(1152269510,(34.5,-78.5),6.4,'SPIC N SPAN','teald','paper')
F(1131131495,(.2,-26.4),'brick',SH(.4,6.4,2.5,'bgreen',[('w',.5,3.0),('d',3.1,4.2),('w',4.3,6.3)],riser=.55),do(sign,.3,6.5,2.55,3.1,'bgreen','THE VILLAGE PANTRY','paper'),W1(1.2,2.2,3.9,5.1),W1(4.6,5.6,3.9,5.1))
# ------------------------------------------------------------------ the Devonshire Arms, up St John Street: a white front and a stone gable towards the village
F(1156162658,(-21.2,41.6),'paintw',*[W1(x,x+.9,3.7,5.1,1,'blackp','blackp',.4,sw=.08) for x in (1.2,4.2,8.4,11.0)],W1(1.0,2.4,1.0,2.6,1,'blackp','blackp',.3,lit=True),W1(4.0,5.4,1.0,2.6,1,'blackp','blackp',.3,lit=True),DR(6.6,7.6,.1,2.5,'blackp',None,True),W1(9.0,10.8,1.0,2.6,1,'blackp','blackp',.3,lit=True),do(sign,4.6,9.4,2.95,3.6,'cream','THE DEVONSHIRE ARMS','maroon','georgiab.ttf',d=.08),do(box,'blackp',0,12.6,-.04,0,-.5,.5),do(lantern,6.1,2.3),do(lantern,8.1,2.3))
F(1156162658,(-31.2,39.05),'dark',do(sign,8.8,14.6,3.6,5.2,'cream',d=.06),do(words,'THE',10.8,12.6,4.75,5.1,'maroon','georgiab.ttf',.8,-.07),do(words,'DEVONSHIRE',9.1,14.3,4.2,4.8,'maroon','georgiab.ttf',.9,-.07),do(words,'ARMS',10.4,13.0,3.7,4.25,'maroon','georgiab.ttf',.9,-.07))
# ------------------------------------------------------------------ Greene Parade: not on the map. Its place comes from sight lines in three photographs; length and signs are a guess
def greene():
    x1,y1,y0,d=39.6,-26.4,-38.2,5.6;L=y1-y0;z=max(ground(x1+1,y1-2),ground(x1+1,y0+2),ground(x1+1,(y0+y1)/2))+.06
    frame(x1,y0,math.pi/2,z)   # x runs north along the front, the street is towards -y
    G_('LEN',L);G_('SHT',3);h=2.95
    holes=[(.7,5.2,0,2.35),(6.4,11.0,0,2.35)];wall('buff',0,L,-1,h,holes)
    for a,b in ((0,0),(L,L)): quad('buff',[(a,0,-1),(a,d,-1),(a,d,h),(a,d/2,h+1.7),(a,0,h)],[(0,-1),(d,-1),(d,h),(d/2,h+1.7),(0,h)])
    quad('buff',[(0,d,-1),(L,d,-1),(L,d,h),(0,d,h)],[(0,-1),(L,-1),(L,h),(0,h)])
    quad('slate',[(-.2,-.3,h-.1),(L+.2,-.3,h-.1),(L+.2,d/2,h+1.75),(-.2,d/2,h+1.75)],[(0,0),(L,0),(L,3.6),(0,3.6)]);quad('slate',[(-.2,d+.3,h-.1),(L+.2,d+.3,h-.1),(L+.2,d/2,h+1.75),(-.2,d/2,h+1.75)],[(0,0),(L,0),(L,3.6),(0,3.6)])
    for a,s,fr in ((.7,'BOZO YARD','blackp'),(6.4,'ALORA','blackp')):
        shop(a,a+4.55,2.35,fr,[('w',a+.05,a+2.0),('d',a+2.05,a+3.15),('w',a+3.2,a+4.5)],stock=None,riser=.45);sign(a-.1,a+4.7,2.38,2.86,fr,s,'paper','trebuc.ttf')
        SHOPS.append((Vector(XF((a+2.3,-.12,1.9))),Vector((1,0,0)),1.1,3))
    quad('flag',[(-.3,-1.7,.005),(L+.3,-1.7,.005),(L+.3,0,.005),(-.3,0,.005)]);aboard(9.7,-1.4,0,'COFFEE','bluef');unframe()
    SOLID.append(((x1-d,y0),(x1,y1),.3))
    for i,a in (('bozo-yard',.7),('alora-coffee',6.4)): HANDMADE[i]=(x1,y0+a,x1,y0+a+4.55,x1,y0+a+2.6,1,0,z)
HANDMADE={}
def shape_ground():
    global HT
    # Elliot Street climbs away from the High Street on one even slope: the survey has a trough at the join
    e=samp(HT,(XX-AX0)/AS,(4-AY0)/AS+0*XX)-.1*(XX>-29.6);t=np.clip((YY-4.5)/6,0,1);w=np.clip((XX+48)/6,0,1)*(XX<-20)*((YY>4.6)&(YY<10.5));far_=samp(HT,(XX-AX0)/AS,(10.5-AY0)/AS+0*XX);HT=HT*(1-w)+(e+(far_-e)*(.75*t+.25*t*t))*w
    q=(XX>38)&(XX<42.2)&(YY>-39)&(YY<-25.8)&~COR&~NEARC;HT=np.where(q,ground(41,-32),HT)
    e=EDGE[(1133304833,(87.9,-29.4))];(ox,oy),(ux,uy)=e['o'],e['ux'];t=(XX-ox)*ux+(YY-oy)*uy;d1=np.maximum(0,(XX-ox)*uy-(YY-oy)*ux);d2=np.maximum(0,-.2-OO)   # the pub's forecourt: one even slope from the wall to the pavement
    xc=68.5+(YY+32.9)*.4065;d3=np.maximum(0,(XX-xc-3)*.926);s=samp(HT,(xc+2.5-AX0)/AS,(YY-AY0)/AS);w1,w2,w3=[1/(d+.05) for d in (d1,d2,d3)]
    q=(t>-2)&(t<e['L']+3)&((XX-ox)*uy-(YY-oy)*ux>-.3)&(d1<15)&(OO<-.2)&(XX>xc+3);HT=np.where(COR|(XX<xc+3)&rm_,HT,pull(HT,q,(e['base']*w1+(gzv(XX)+.1)*w2+s*w3)/(w1+w2+w3),2))
def paint():
    global KL
    paved_=[(-29.75,2),*COOP_K,(COOP_W(14.85),14.85),(COOP_W(2),2)]
    c=inpoly(mX,mY,FORE)&(mo<-.1);KL=np.where(c,TAR,KL);c=inpoly(mX,mY,MOUTH)&(mo<-.2);KL=np.where(c,SETT,KL);c=inpoly(mX,mY,paved_)&(mo<-.2);KL=np.where(c,FLAG,KL);c=inpoly(mX,mY,[(-54.3,-3),(-49.5,-3),(-49.6,4),(-50.4,9),(-52,16),(-55.2,16)]);KL=np.where(c,FLAG,KL)
    c=(mX>-25)&(mX<-12)&(mY>33)&(mY<50)&(KL==GRASS);KL=np.where(c,FLAG,KL)
    c=(mX>66)&(mX<92)&(mY>-46)&(mY<-14)&((KL==GRASS)|(mX>76)&(mo<-.9)&(KL!=SETT));KL=np.where(c,TAR,KL)   # the pub's parking
    area_(FLAG,[(38.5,-39),(42,-39),(42,-25.8),(38.5,-25.8)])
# ------------------------------------------------------------------ the garden corner, the bollards, the bins
def extras():
    greene()
    hip(1131045243,-64.3,-54.3,-1.9,7.6,7.0,9.4,1.2,5.0)
    rl=EDGE[(1133304833,(87.9,-29.4))];(ox,oy),(ux,uy),L=rl['o'],rl['ux'],rl['L'];zb=BY_[1133304833]['lo']-Z0
    for t in (.6,L-.6): chim('brick',ox+ux*t-uy*3.4,oy+uy*t+ux*3.4,zb+8.8,zb+12.0,.85,1.15,math.atan2(uy,ux))
    zb=BY_[1131001161]['lo']-Z0;chim('dark',-104.2,-28.2,zb+7.6,zb+10.4,.9,1.7,0,3)
    # the mouth of Elliot Street: a refuge with its beacon, and railings round Northwood's corner
    a=math.pi/2-.15;island(oval(-38.4,2.6,3.5,.95,a));beacon(-38.0,4.7,a);kbollard(-37.9,5.5,a);kbollard(-38.8,-.1,a);tube('blackp',(-38.5,2.6,roadz(-38.5,2.6)),(-38.5,2.6,roadz(-38.5,2.6)+1.1),.2,12)
    fence_([(-50.3,3.2),(-50.6,8.5),(-51.8,14)],1.1)
    # Athens Way: two more refuges
    island([(-177.4,-34.9),(-180,-34.6),(-185,-34.0),(-186.2,-35.4),(-185.8,-37.2),(-184.4,-37.6),(-181,-36.3)]);beacon(-181.6,-35.6,0);kbollard(-178.6,-35.05,0);island(oval(-199.4,-29.9,3.0,1.2,.56));beacon(-199.4,-29.9,.56);kbollard(-197.4,-28.7,.56)
    for i in range(7): x=-7.0+i*1.7;x,y=(-7.1,-yc(-7.1)-1.0+i*1.7);z=ground(x,y);tube('blackp',(x,y,z),(x,y,z+1.0),.07,8);tube('blackp',(x,y,z+1.0),(x,y,z+1.06),.09,8);SOLID.append(((x-.05,y-.05),(x+.05,y+.05),.15))
    # the wide paved corner beside the Co-op, with its kerb and yellow lines
    K=[COOP_K[0]]
    for a,b in zip(COOP_K,COOP_K[1:]):
        n=max(1,round(math.dist(a,b)/.7));K+=[(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n) for k in range(1,n+1)]
    slew=lambda y:y-.96*min(1,max(0,(y-12)/3.81))**2;W_=[(COOP_W(slew(y)),slew(y)) for x,y in K];at=lambda i,t:(K[i][0]+(W_[i][0]-K[i][0])*t,K[i][1]+(W_[i][1]-K[i][1])*t);rise=lambda y:.005+.105*min(1,max(0,(y-4.5)*2));up_=lambda p,h:(*p,ground(*p)+h);top=lambda i,t:(*at(i,t),ground(max(at(i,t)[0],-29.45),at(i,t)[1])+rise(K[i][1]))
    for i in range(len(K)-1):
        L=W_[i][0]-K[i][0];T=[.15/L]+[.15/L+(1-.15/L)*k/6 for k in range(1,7)]
        quad('kerb',[up_(at(i+1,0),-.12),up_(at(i,0),-.12),top(i,0),top(i+1,0)]);quad('kerb',[top(i+1,0),top(i,0),top(i,T[0]),top(i+1,T[0])])
        for u,v in zip(T,T[1:]): quad('flag',[top(i+1,u),top(i,u),top(i,v),top(i+1,v)])
        for o in (-.42,-.22): p=lambda j,o:(K[j][0]+o,K[j][1]);quad('yellow',[up_(p(i+1,o-.07),.03),up_(p(i,o-.07),.03),up_(p(i,o),.03),up_(p(i+1,o),.03)])
    n=len(K)-1;quad('kerb',[up_(at(n,1),-.08),up_(at(n,0),-.08),up_(at(n,0),.1),up_(at(n,1),.1)])
    y0=-yc(-29.75)-4.55   # and the kerb down to the High Street's own
    for k in range(8):
        a,b=y0+(4.5-y0)*k/8,y0+(4.5-y0)*(k+1)/8;z=lambda y:ground(-29.45,y)+.01;quad('kerb',[(-29.75,b,z(b)-.2),(-29.75,a,z(a)-.2),(-29.75,a,z(a)),(-29.75,b,z(b))]);quad('kerb',[(-29.75,b,z(b)),(-29.75,a,z(a)),(-29.6,a,z(a)),(-29.6,b,z(b))]);quad('kerb',[(-29.6,b,z(b)),(-29.6,a,z(a)),(-29.45,a,z(a)-.01),(-29.45,b,z(b)-.01)])
def christmas():   # Lees hangs its lights on the lamp posts; what the shops put up is a guess
    string((1131131476,-61.2),[(.9,.2,4.25),(4.6,.2,4.25),(8.3,.2,4.25),(12,.2,4.25),(15,.2,4.25)],.3,.045,.14)
    string((1131131498,18.6),[(.1,.2,3.36),(4.2,.2,3.36)],.24,.042,.1);string((1131184941,13.2),[(.1,.2,4.02),(5.5,.2,4.02)],.26,.042,.1)
    string((1133304833,(87.9,-29.4)),[(.3,.25,7.7),(5.6,.25,7.7),(11.2,.25,7.7),(16.6,.25,7.7)],.32,.05,.18)
    string((1131027879,-133.3),[(5,.2,3.34),(9.8,.2,3.34)],.26,.042,.1)
    for x,y,z in LAMPS: [bulb(Vector((x+r*.42*math.cos(a*math.pi/4),y,z-.75+r*.42*math.sin(a*math.pi/4))),.045) for a in range(8) for r in (1,.55)]
PL_=lambda i,x,a=0,b=0,d=0:((i,x),a,b,d)
REACH=[('Apollo\'s',-128,-15.8),('Red Lion',84.5,-32),('Thomas Street',52,-45),('Stamford Street',-3,-24),('St John Street',-15,20),('Devonshire Arms',-18,42)]
# Acorn Mill, four floors of windows behind the pub
for m_,L_ in (((-3.8,75.5),55),((-31.4,58.0),34.9)): F(1156162661,m_,'dark',*[W1(x*4.1+1.4,x*4.1+3.0,z,z+2.1,2,'quoin','wframe',.4) for x in range(int((L_-1)/4.1)) for z in (1.6,5.2,8.8,12.4)])
# three more listed places with no photograph to go by: plain fronts, no signs, all a guess
# The Angel Inn: open, confirmed locally 23 Dec 2026. One photograph catches its south end: stone, dark windows, a dark green LIVE board. The rest of the front and the name sign are a guess
PUBS.add(1131045259)
F(1131045259,(-154.6,.6),'dark',*[W1(x,x+1,3.3,4.6,1,'quoin','blackp',.4) for x in (1.3,5.2,9.2,12.6)],*[W1(a,b,1.0,2.4,2,'quoin','blackp',.3,lit=True) for a,b in ((1.2,2.8),(5.0,6.6),(11.6,13.2))],DR(8.3,9.3,.1,2.3,'blackp','quoin',True),do(sign,4.6,10.6,2.62,3.15,'bgreen','THE ANGEL INN','goldp','georgiab.ttf',d=.08),do(lantern,8.0,2.0),do(lantern,9.6,2.0),do(sign,13.75,14.85,1.1,2.5,'bgreen',d=.05),do(words,'LIVE',13.85,14.75,1.95,2.35,'paper',y=-.065),do(disc,'paper',14.3,1.6,0,.16,-.065))
F(1131045258,(-152.7,-8.9),'dark',SH(.4,3.1,2.4,'wframe',[('w',.4,1.2),('d',1.2,2.2),('w',2.2,3.1)],riser=.8,rm='dark'))
F(1131027875,(-151.6,-14.7),'buff',do(sign,4.9,8.1,3.1,4.0,'paper',d=.05),do(words,'GMX',5.1,6.8,3.2,3.95,'sky',y=-.065),W1(3.0,4.0,1.9,3.0,1,'quoin','brown'))
F(1133304822,(22.1,23.5),'brick',*[W1(x,x+1,3.2,4.4,1,'lintel') for x in (1.5,6.4,11)],W1(1.5,3.2,1.0,2.4,2),W1(10,11.8,1.0,2.4,2),DR(6.2,7.3,.1,2.3,'navy','lintel'))
F(1131131481,(-81.4,-38.8),'brick',DR(1.2,2.3,.1,2.3,'navy','lintel'))
PLACES={'la-bella':PL_(1131027879,-133.3,5,9.8,7.4),'selwyns-english-fish-and-chips':PL_(1131045209,-115.1,0,0,3.85),'sub-space':PL_(1131045210,-110.3,0,0,3.6),'paach-baii':PL_(1131045214,-96.4,0,0,3.3),
 'lees-spice-lounge':PL_(1131045232,-81.7,.6,6.4,5.4),'village-pizza':PL_(1131045231,-71.7,0,0,3.4),'dele-coffe-house':PL_(1131184941,13.2,0,0,3.4),'lucky-fortune':PL_(1131184944,27.3,0,0,3.4),'red-lion':PL_(1133304833,(87.9,-29.4),0,0,8.4),
 'lees-tandoori':PL_(1131131473,-74.6,0,0,2.7),'masuma-express':PL_(1131131494,3.6,0,0,2.8),'chapter-one':PL_(1131131498,18.6,0,0,3.5),'village-tea-room':PL_(1152269520,(63.3,-37.5),0,0,3.9),'village-bakery':PL_(1152269515,(41.4,-55.1),0,0,4.0),
 'society-by-whittles':PL_(1131131476,-61.2,1.0,14.8,6.8),'village-pantry':PL_(1131131495,(.2,-26.4),0,0,3.6),'milan-bar':PL_(1156162658,(-21.2,41.6),0,0,7.1),'angel-inn':PL_(1131045259,(-154.6,.6),0,0,8.5),'lees-reform-club':PL_(1133304822,(22.1,23.5),0,0,6.7),'royal-british-legion-lees-and-district':PL_(1131131481,(-81.4,-38.8),0,0,1.7)}
