# 2. garis tepi halus → mask2.npz, toec.npz
import os;HERE=os.path.dirname(os.path.abspath(__file__))
# garis tepi halus (vektor): rahang, dada, perut, dua kaki kanan dengan 5 jari
import cv2,numpy as np
S=4
def cr(P,closed=False,n=14):
    P=np.array(P,float);N=len(P);o=[]
    for i in range(N if closed else N-1):
        g=(lambda j:P[j%N]) if closed else (lambda j:P[min(max(j,0),N-1)])
        p0,p1,p2,p3=g(i-1),g(i),g(i+1),g(i+2)
        for t in np.linspace(0,1,n,endpoint=False):o.append(.5*(2*p1+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3))
    if not closed:o.append(P[-1])
    return np.array(o)
old=(cv2.imread(HERE+'/siluet.png',0)>0).astype(np.float32);H,W=old.shape
big=(cv2.resize(cv2.GaussianBlur(old,(0,0),2.0),(W*S,H*S),interpolation=cv2.INTER_CUBIC)>.5).astype(np.uint8)
def fill(m,P,v=1):cv2.fillPoly(m,[np.round((np.array(P)+.5)*S*16-8).astype(np.int32)],v,shift=4)
# tepi bawah: dagu → tenggorokan → dada → perut → pangkal paha (diteruskan di balik kaki)
low=cr([(116,712),(118,727),(124,742),(134,754),(148,763),(166,769),(188,771.5),(212,770.5),(240,766.5),(270,760.5),(300,754.5),(330,748.5),(357,741.5),(382,732),(405,719.5),(426,704),(444,686),(460,666.5),(475,647),(490,627),(504,612.5),(520,604.5),(545,601.5),(574,600),(608,595),(640,587),(668,582),(694,581.5),(720,584.5),(745,590),(770,597.5),(800,609),(830,620.5),(860,629.5),(890,636),(925,641.5),(960,645.5),(1000,648),(1040,646),(1070,640.5),(1095,632)])
fill(big,np.vstack([low,[(1095,900),(60,900),(60,712)]]),0)
fill(big,np.vstack([low,[(1095,600),(960,615),(860,595),(760,565),(690,545),(600,540),(520,560),(440,650),(380,700),(300,725),(200,735),(150,715)]]),1)
# punggung kepala dekat ketiak kiri
bk=cr([(322,438.5),(309,446),(294,455),(278,467),(262,480),(246,492),(230,503.5)]);fill(big,np.vstack([bk,[(214,490),(255,462),(290,446),(313,439)]]),0);fill(big,np.vstack([bk,[(260,520),(340,470)]]),1)
# hapus kaki kanan lama (di luar badan)
P0=big.copy();fill(big,[(1084,655),(1130,650),(1213,645),(1300,662),(1300,820),(1084,820)],0)
legF=cr([(563,556),(568,537),(583,522),(606,515),(632,515.5),(653,526),(666,543),(669,562),(666,584),(660,606),(651,629),(640,650),(629,671),(621,688),(615,701),(611,711),(603,717.5),(591,719),(577,716),(563,710),(553,699),(551,686),(557,675),(566,664),(572,650),(576,632),(577,614),(573,597),(566,577)],True)
# lengan jauh: tepi bawah mengikuti garis merah pemilik game
edge=cr([(436,402),(418,408),(398,414),(376,420.5),(355,427),(338,432.5),(322,438.5)])
fill(big,np.vstack([edge,[(300,449),(235,500),(85,500),(85,330),(424,330),(426,396)]]),0)
fill(big,np.vstack([edge,[(340,450),(440,430)]]),1)
fill(big,[(424,404),(433,399.5),(442,395.5),(447,404),(430,411)],1);fill(big,[(1200,410),(1221,413),(1228,419),(1200,421)],1)
armJ=cr([(436,410),(428,403),(422,389),(414,374),(402,361.5),(387,353),(369,348.5),(349,349.5),(329,353.5),(307,359),(286,364.5),(269,372),(255,379),(243,384),(232,387.5),(220,393),(209,401),(203,412),(205,425),(214,434),(227,437),(241,436),(257,436.5),(273,437),(289,435),(305,431),(321,426.5),(336,422),(347,420.5),(355,423.5),(362,430),(380,436),(410,430)],True)
# kaki belakang jauh dihaluskan
eb=cr([(1040,356),(1062,370),(1085,382),(1112,392),(1140,400),(1170,405),(1200,409),(1218,412)])
fill(big,np.vstack([eb,[(1218,330),(1160,300),(1046,310),(1040,340)]]),0)
fill(big,np.vstack([eb,[(1218,440),(1040,420)]]),1)
armB=cr([(1046,372),(1045,355),(1050,340),(1062,331),(1080,327),(1101,328),(1122,334),(1141,343),(1158,354),(1173,367),(1187,382),(1200,397),(1214,412),(1190,425),(1100,410)],True)
legB=cr([(1093,628),(1099,604),(1116,576),(1140,553),(1168,537),(1198,527),(1226,531),(1243,551),(1250,577),(1246,600),(1232,617),(1218,629),(1213,640),(1221,649),(1238,658),(1254,672),(1264,690),(1267,708),(1263,724),(1251,735),(1234,741),(1214,743),(1196,740),(1183,731),(1175,719),(1162,707),(1143,696),(1121,686),(1103,674),(1093,656)],True)
TOE={'F':[[(563,683),(551,674),(542,665),(538,655)],[(566,690),(543,689.5),(521,686.5),(506,676)],[(567,701),(544,710.5),(522,716.5),(500,715)],[(580,707),(569,727),(556,740.5),(537,749)],[(594,705),(603,721),(614,730.5),(631,732.5)]],
     'B':[[(1190,727),(1172,733),(1158,740),(1144,747)],[(1199,733),(1189,751),(1182,766),(1175,780)],[(1214,735),(1213,756),(1211,773),(1205,790)],[(1232,732),(1240,750),(1246,764),(1249,778)],[(1248,722),(1261,733),(1271,741),(1284,746)]],
     'J':[[(236,404),(229,390),(229,379),(235,368)],[(228,406),(206,398.5),(187,397.5),(168,403)],[(224,415),(202,422),(184,433),(170,448)],[(226,421),(211,436),(201,449),(199,466)],[(232,421),(230,437),(234,451),(244,462)]]}
RR=[5.6,5.1,6.2,6.5,6.3]+[7.6,7.4,7.6,7.4,7.4]+[7.0,7.2,7.3,7.4,6.9]
RAD=lambda t,r:r*(1.55-.74*t**.7+.07*np.exp(-((t-.72)/.15)**2))
def toe(P,r):
    c=cr(P,n=30);d=np.r_[0,np.cumsum(np.hypot(*np.diff(c,axis=0).T))];t=d/d[-1];m=np.zeros((H*S,W*S),np.uint8)
    L_=d[-1]
    for (x,y),dd,q in zip(c,d,t):
        rr=RAD(q,r);e=L_-dd;rr=min(rr,np.sqrt(max(rr*rr-max(rr*1.1-e,0)**2/1.21,.8)))     # ujung membulat meruncing
        cv2.circle(m,(int(round((x+.5)*S*16-8)),int(round((y+.5)*S*16-8))),int(rr*S*16),1,-1,cv2.LINE_8,4)
    return m,c,t
def full(P):m=np.zeros((H*S,W*S),np.uint8);fill(m,P,1);return m
LF,LB=full(legF),full(legB);TA=[toe(p,q) for p,q in zip(TOE['F']+TOE['B']+TOE['J'],RR)];TF,TB,TJ=TA[:5],TA[5:10],TA[10:]
near=np.maximum(LF,LB)
for m,_,_ in TF+TB:near=np.maximum(near,m)
# sela jari dibulatkan
def cl(m,k):
    e=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k));return cv2.morphologyEx(m,cv2.MORPH_CLOSE,e)
nB=np.maximum(LB,np.max([m for m,_,_ in TB],0));near=np.maximum(cl(np.maximum(LF,np.max([m for m,_,_ in TF],0)),13),cl(nB,21))
far1=full(armJ)
for m,_,_ in TJ:far1=np.maximum(far1,m)
far1=cl(far1,17);far=np.maximum(far1,full(armB))*(1-np.maximum(big,near))
allm=np.maximum(np.maximum(big,near),far)
dn=lambda m:cv2.resize(m.astype(np.float32),(W,H),interpolation=cv2.INTER_AREA)
np.savez('mask2.npz',a=dn(allm),near=dn(near),body=dn(big),LF=dn(LF),LB=dn(LB),far=dn(far),toes=np.stack([dn(m) for m,_,_ in TA]))
np.savez('toec.npz',**{f'c{i}':c for i,(_,c,t) in enumerate(TA)},**{f't{i}':t for i,(_,c,t) in enumerate(TA)})
