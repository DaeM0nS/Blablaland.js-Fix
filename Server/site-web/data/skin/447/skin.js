({w:550,h:400,fps:25,bg:16777215,classes:{"Skin":9},
sym:{"0":{"t":3,"n":1,"f":[[]]},"1":{"t":1,"b":[0,0,23.75,34.9],"d":[[[0,255,255],"m463 460q3-136-77-269-57-94-135-159 18 96-97 181-84 62-122 154-20 46-20 94 0 93 66 159 66 66 159 66 94 0 160-66 66-66 66-160zm-233-350q23-51-1-110 70 45 142 145 108 153 104 316 0 98-70 168-70 69-168 69-98 0-168-69-69-70-69-168 0-51 21-99 40-96 126-158 63-49 83-94z"]]},"2":{"t":3,"n":1,"f":[[{"d":1,"c":1,"m":[1,0,0,1,0,0]}]]},"3":{"t":1,"b":[0,0,22.55,32.7],"d":[[[2,[0.0171356201171875,0,0,-0.0171356201171875,11.25,16.35],0,[[0,255,0],[255,255,255]],0],"m142 181q115-85 97-181 78 65 135 159 80 133 77 269 0 94-66 160-66 66-160 66-93 0-159-66-66-66-66-159 0-48 20-94 38-92 122-154z"]]},"4":{"t":3,"n":1,"f":[[{"d":1,"c":3,"m":[1,0,0,1,0,0]}]]},"5":{"t":1,"b":[6.45,-0.25,28.25,32.45],"d":[[[2,[0.002410888671875,0.0067901611328125,0.0067901611328125,-0.002410888671875,19.8,16.55],0,[[0,16777215,255],[255,16777215,0]],0],"m565 372q0 72-51 123-51 51-123 51-72 0-123-51-51-51-51-123 0-73 51-124 51-51 123-51 72 0 123 51 51 51 51 124z"],[[1,[0.00787353515625,0,0,-0.00787353515625,12.9,16.1],0,[[0,16777215,255],[255,16777215,0]],0],"m371-3q26 90-68 168-96 82-133 163-48 103 1 196 25 53 73 85 60 41 143 37l-33 3q-93 0-159-66-66-66-66-159 0-48 20-94 38-92 122-154 115-85 97-181l3 2z"],[[1,[-0.001556396484375,0.0128173828125,0.0128173828125,0.001556396484375,23.45,14.65],0,[[0,16777215,255],[255,16777215,0]],0],"m395 35q36 37 75 97 77 122 89 243 12 197-152 254 40-25 68-75 47-82 34-196-13-115-36-177-19-55-78-146z"]]},"6":{"t":3,"n":1,"f":[[{"d":1,"c":2,"m":[1,0,0,1,5.85,-1.85],"x":[1,1,1,0.6992,0,0,0,0],"n":"C_1","bl":"layer"},{"d":3,"c":4,"m":[1,0,0,1,6.45,-0.25],"x":[1,1,1,0.6992,0,0,0,0],"n":"C_0","bl":"layer"},{"d":7,"c":5,"m":[1,0,0,1,0,0]}]]},"7":{"t":3,"n":11,"f":[[{"d":1,"c":6,"m":[1,0,0,1,-17.9,-33.25]}],[],[],[],[],[],[],[],[],[],[]],"l":{"action_0":1,"action_1":2,"action_2":3,"action_10":4,"action_11":5,"action_20":6,"action_21":7,"action_30":8,"action_40":9,"action_50":10,"action_51":11}},"8":{"t":3,"n":1,"f":[[{"d":1,"c":7,"m":[1,0,0,1,0,0],"n":"uncached"}]]},"9":{"t":3,"n":1,"f":[[{"d":1,"c":8,"m":[1.14142,0,0,1.13614,0,0],"n":"body"}]]}},
code($,D){
$.cls(D,"bbl$ExternalSecurity","bbl.ExternalSecurity",()=>D.flash$display$MovieClip,[],S=>class bbl$ExternalSecurity extends S{
$ctor(){
super.$ctor();
return;
}
static _securityInit=undefined;
static securityInit(){
D.flash$system$Security.allowDomain("*.daemonline.com");
D.flash$system$Security.allowDomain("*.blablaland.com");
D.flash$system$Security.allowDomain("daemonline.com");
D.flash$system$Security.allowDomain("blablaland.com");
return;
}
},function(){
this._securityInit=this.securityInit();
return;
});
$.cls(D,"perso$SkinBase","perso.SkinBase",()=>D.bbl$ExternalSecurity,[],S=>class perso$SkinBase extends S{
constructor(){super();this.actionAllowedToView=null;this.body=null;this.$_loadDanceUtil=false;this.$_loadSitUtil=false;this.$_autoClearSkinAction=false;this.$_currentDanceAction=0;this._slotNameList=null;this._camera=null;this._walker=null;this.$__walkSpeed=NaN;this.$__swimSpeed=NaN;this.$__jumpStrength=NaN;this.$__gravity=NaN;this.$__skinPhysicHeight=NaN;this.$__skinWaterPhysicHeight=NaN;this.$__skinGraphicHeight=NaN;this.$__skinWaterGraphicHeight=NaN;this.$__haveFoot=false;this.firstCamera=null}
get loadDanceUtil(){return this.$_loadDanceUtil}set loadDanceUtil(v){this.$_loadDanceUtil=(!!v)}
get loadSitUtil(){return this.$_loadSitUtil}set loadSitUtil(v){this.$_loadSitUtil=(!!v)}
get autoClearSkinAction(){return this.$_autoClearSkinAction}set autoClearSkinAction(v){this.$_autoClearSkinAction=(!!v)}
get currentDanceAction(){return this.$_currentDanceAction}set currentDanceAction(v){this.$_currentDanceAction=(v>>>0)}
get _walkSpeed(){return this.$__walkSpeed}set _walkSpeed(v){this.$__walkSpeed=(+v)}
get _swimSpeed(){return this.$__swimSpeed}set _swimSpeed(v){this.$__swimSpeed=(+v)}
get _jumpStrength(){return this.$__jumpStrength}set _jumpStrength(v){this.$__jumpStrength=(+v)}
get _gravity(){return this.$__gravity}set _gravity(v){this.$__gravity=(+v)}
get _skinPhysicHeight(){return this.$__skinPhysicHeight}set _skinPhysicHeight(v){this.$__skinPhysicHeight=(+v)}
get _skinWaterPhysicHeight(){return this.$__skinWaterPhysicHeight}set _skinWaterPhysicHeight(v){this.$__skinWaterPhysicHeight=(+v)}
get _skinGraphicHeight(){return this.$__skinGraphicHeight}set _skinGraphicHeight(v){this.$__skinGraphicHeight=(+v)}
get _skinWaterGraphicHeight(){return this.$__skinWaterGraphicHeight}set _skinWaterGraphicHeight(v){this.$__skinWaterGraphicHeight=(+v)}
get _haveFoot(){return this.$__haveFoot}set _haveFoot(v){this.$__haveFoot=(!!v)}
get walker(){
return this._walker;
}
set walker(r1){
this._walker=r1;
return;
}
get slotNameList(){
return this._slotNameList;
}
set slotNameList(r1){
this._slotNameList=r1;
return;
}
get walkSpeed(){
return this._walkSpeed;
}
set walkSpeed(r1){r1=(+r1);
this._walkSpeed=r1;
return;
}
get haveFoot(){
return this._haveFoot;
}
set haveFoot(r1){r1=(!!r1);
this._haveFoot=r1;
return;
}
get gravity(){
return this._gravity;
}
set gravity(r1){r1=(+r1);
this._gravity=r1;
return;
}
get swimSpeed(){
return this._swimSpeed;
}
set swimSpeed(r1){r1=(+r1);
this._swimSpeed=r1;
return;
}
get jumpStrength(){
return this._jumpStrength;
}
set jumpStrength(r1){r1=(+r1);
this._jumpStrength=r1;
return;
}
get skinPhysicHeight(){
return this._skinPhysicHeight;
}
set skinPhysicHeight(r1){r1=(+r1);
this._skinPhysicHeight=r1;
return;
}
get skinGraphicHeight(){
return this._skinGraphicHeight;
}
set skinGraphicHeight(r1){r1=(+r1);
this._skinGraphicHeight=r1;
return;
}
get skinWaterPhysicHeight(){
return this._skinWaterPhysicHeight;
}
set skinWaterPhysicHeight(r1){r1=(+r1);
this._skinWaterPhysicHeight=r1;
return;
}
get skinWaterGraphicHeight(){
return this._skinWaterGraphicHeight;
}
set skinWaterGraphicHeight(r1){r1=(+r1);
this._skinWaterGraphicHeight=r1;
return;
}
setSlotName(r1,r2){r1=(r1>>>0);r2=$.s(r2);
l13:for(;;){if(this._slotNameList.length<(r1+1)){this._slotNameList.push(null);
continue l13;}
$.p(this._slotNameList,r1,r2);
return;
}}
unloadSkinUtil(){let r1,r2,t0,t1,s0,t2;
b113:{r1=null;
r2=(0>>>0);
if(!this.firstCamera){break b113;}
b32:{t0=(!!this.firstCamera.mainUser);
t1=!t0;
s0=t0;
if(t1){break b32;}
t2=(!!this.firstCamera.userInterface);
s0=t2;
}
if(!s0){break b113;}
if($.m(this.firstCamera.mainUser,"skin")!=this){break b113;}
r1=this.firstCamera.getClassByName("bbl.GlobalProperties");
r2=(0>>>0);
l101:for(;;){if(r2<r1.mainApplication.utilList.length){b97:{if($.g(r1.mainApplication.utilList,r2).id!=2){break b97;}
$.g(r1.mainApplication.utilList,r2).removeUtil();
r2=((r2-1)>>>0);
}
r2=((+r2+1)>>>0);
continue l101;}
break b113;}}
return;
}
onFxAction(r1){let t0,t1,s0,t2,s1,t3,t4,t5,t6,t7,t8,t9,t10,t11;
b149:{if(r1.fxSid!=0){break b149;}
b44:{this.currentDanceAction=r1.data.bitReadUnsignedInt(8);
t0=!(r1.activ==true);
t1=this.walker;
s0=t1;
if(t0){s1=0;
break b44;}
t2=this.currentDanceAction;
s1=t2;
}
b95:{s0.skinAction=s1;
t3=!(r1.activ==true);
t4=this.walker;
s0=t4;
if(t3){s1=0;
break b95;}
b73:{t5=(this.currentDanceAction==2);
t6=t5;
s1=t5;
if(t6){break b73;}
t7=(this.currentDanceAction==51);
s1=t7;
}
b88:{t8=!s1;
if(t8){s1=1;
break b88;}
s1=129;
}
}
b113:{s0.skinActionPriority=s1;
t9=(!!this.walker.skinAction);
t10=!t9;
s0=t9;
if(t10){break b113;}
t11=(!!this.walker.clientControled);
s0=t11;
}
if(!s0){this.removeEventListener("enterFrame",$.m(this,"checkDanseFrame"),false);
break b149;}
this.addEventListener("enterFrame",$.m(this,"checkDanseFrame"),false,0,true);
this.checkDanseFrame();
}
return;
}
dispose(){let r1,t0,t1,s0,t2,t3,t4,t5;
b104:{r1=undefined;
this.unloadSkinUtil();
this.removeEventListener("enterFrame",$.m(this,"checkDanseFrame"),false);
if(!this.firstCamera){break b104;}
b42:{t0=(!!this.firstCamera.mainUser);
t1=!t0;
s0=t0;
if(t1){break b42;}
t2=(!!this.firstCamera.userInterface);
s0=t2;
}
if(!s0){break b104;}
b85:{this.firstCamera.userInterface.addEventListener("onAction",$.m(this,"onInterfaceDanceAction"));
this.firstCamera.userInterface.addEventListener("onAction",$.m(this,"onInterfaceAssisAction"));
t3=($.m(this.firstCamera.mainUser,"skin")==this);
t4=!t3;
s0=t3;
if(t4){break b85;}
t5=this.autoClearSkinAction;
s0=t5;
}
if(!s0){break b104;}
r1=this.firstCamera.getClassByName("bbl.GlobalProperties");
r1.mainApplication.clearAllSkinAction();
}
return;
}
checkDanseFrame(r1=null){let t0,t1,s0,t2,r2,t3,t4,t5,t6,t7,t8,t9,t10,t11,t12,t13,t14;
b18:{t0=(!!this.walker.dodo);
t1=!t0;
s0=t0;
if(t1){break b18;}
t2=(this.currentDanceAction==2);
s0=t2;
}
b92:{if(!s0){b65:{t5=(!this.walker.dodo);
t6=!t5;
s0=t5;
if(t6){break b65;}
t7=(this.currentDanceAction==51);
s0=t7;
}
if(!s0){break b92;}
t8=this.walker;
r2=2;
this.currentDanceAction=2;
t9=r2;
r2=undefined;
t8.skinAction=t9;
this.doTheDanse(true,2);
break b92;}
t3=this.walker;
r2=51;
this.currentDanceAction=51;
t4=r2;
r2=undefined;
t3.skinAction=t4;
this.doTheDanse(true,51);
}
b111:{t10=(!this.walker.onFloor);
t11=t10;
s0=t10;
if(t11){break b111;}
t12=(!(this.walker.walk==0));
s0=t12;
}
b125:{t13=s0;
if(t13){break b125;}
t14=(!(this.walker.skinAction==this.currentDanceAction));
s0=t14;
}
b145:{if(!s0){break b145;}
this.doTheDanse(false);
this.removeEventListener("enterFrame",$.m(this,"checkDanseFrame"),false);
}
return;
}
doTheDanse(r1,r2=40){let r3,r4,t0,r5;r1=(!!r1);r2=(r2>>>0);
r3=this.firstCamera.getClassByName("fx.SkinAction");
r4=this.firstCamera.getClassByName("bbl.GlobalProperties");
t0=$.n(r3);
r5=t0;
t0.data.bitWriteUnsignedInt(8,r2);
r5.fxSid=0;
r5.persistent=true;
r5.delayed=true;
r5.uniq=true;
r5.activ=r1;
r4.mainApplication.setSkinAction(r5);
return;
}
onInterfaceDance(r1){let t0,t1,s0,t2;
b20:{t0=(!!this.walker.onFloor);
t1=!t0;
s0=t0;
if(t1){break b20;}
t2=(this.walker.walk==0);
s0=t2;
}
b37:{if(!s0){break b37;}
this.doTheDanse((!(this.walker.skinAction==40)));
}
return;
}
onInterfaceAssis(r1){let t0,t1,s0,t2,t3,t4,s1,t5,t6,s2;
b20:{t0=(!!this.walker.onFloor);
t1=!t0;
s0=t0;
if(t1){break b20;}
t2=(this.walker.walk==0);
s0=t2;
}
b69:{if(!s0){break b69;}
b48:{t3=(!(this.walker.skinAction==51));
t4=!t3;
s1=t3;
if(t4){break b48;}
t5=(!(this.walker.skinAction==2));
s1=t5;
}
b66:{t6=!this.walker.dodo;
if(t6){s2=(2>>>0);
break b66;}
s2=(51>>>0);
}
this.doTheDanse(s1,s2);
}
return;
}
onInterfaceAssisAction(r1){let t0,t1,s0,t2;
b20:{t0=(r1.action=="/assi");
t1=t0;
s0=t0;
if(t1){break b20;}
t2=(r1.action=="/assis");
s0=t2;
}
b34:{if(!s0){break b34;}
this.onInterfaceAssis(null);
r1.stopImmediatePropagation();
}
return;
}
onInterfaceDanceAction(r1){let t0,t1,s0,t2,t3,t4;
b65:{if(r1.action!="/danse"){break b65;}
b35:{t0=(r1.actionList.length==0);
t1=t0;
s0=t0;
if(t1){break b35;}
t2=($.g(r1.actionList,0)=="1");
s0=t2;
}
b51:{t3=s0;
if(t3){break b51;}
t4=($.g(r1.actionList,0)=="");
s0=t4;
}
if(!s0){break b65;}
this.onInterfaceDance(null);
r1.stopImmediatePropagation();
}
return;
}
get camera(){
return this._camera;
}
set camera(r1){let r2,r3,r4,r5,r6,r7,t0,t1,s0,t2,t3,t4,t5,t6,t7,t8,t9,t10,t11;
b39:{r2=undefined;
r3=undefined;
r4=null;
r5=null;
r6=null;
r7=null;
t0=(!!this.firstCamera);
t1=!t0;
s0=t0;
if(t1){break b39;}
s0=(!!r1);
}
b50:{t2=!s0;
if(t2){break b50;}
t3=(!(this.firstCamera==r1));
s0=t3;
}
b64:{if(!s0){break b64;}
this.unloadSkinUtil();
this.firstCamera=null;
}
b75:{t4=(!!r1);
t5=!t4;
s0=t4;
if(t5){break b75;}
t6=(!this.firstCamera);
s0=t6;
}
b300:{if(!s0){break b300;}
b93:{t7=(!!r1.mainUser);
t8=!t7;
s0=t7;
if(t8){break b93;}
t9=(!!r1.userInterface);
s0=t9;
}
if(!s0){break b300;}
if($.m(r1.mainUser,"skin")!=this){break b300;}
b217:{this.firstCamera=r1;
r2=r1.getClassByName("bbl.GlobalProperties");
r3=r1.getClassByName("bbl.ExternalLoader");
r4=$.n(r3);
if(!this.loadDanceUtil){break b217;}
r5=r4.getClass("DanceIcon");
t10=r2.mainApplication.addUtil();
r6=t10;
t10.id=2;
r6.utilInterface.iconContent.addChild($.n(r5));
r6.utilInterface.iconContent.buttonMode=true;
r6.utilInterface.iconContent.addEventListener("click",$.m(this,"onInterfaceDance"),false,0,true);
r1.userInterface.addEventListener("onAction",$.m(this,"onInterfaceDanceAction"));
}
if(!this.loadSitUtil){break b300;}
r7=r4.getClass("AssisIcon");
t11=r2.mainApplication.addUtil();
r6=t11;
t11.id=2;
r6.utilInterface.iconContent.addChild($.n(r7));
r6.utilInterface.iconContent.buttonMode=true;
r6.utilInterface.iconContent.addEventListener("click",$.m(this,"onInterfaceAssis"),false,0,true);
r1.userInterface.addEventListener("onAction",$.m(this,"onInterfaceAssisAction"));
}
this._camera=r1;
return;
}
$ctor(){
super.$ctor();
this.actionAllowedToView=[1];
this._slotNameList=[];
this.loadDanceUtil=true;
this.loadSitUtil=true;
this.autoClearSkinAction=true;
this._walkSpeed=1;
this._swimSpeed=1;
this._jumpStrength=1;
this._skinPhysicHeight=25;
this._skinGraphicHeight=32;
this._skinWaterPhysicHeight=25;
this._skinWaterGraphicHeight=32;
this._haveFoot=true;
this._gravity=1;
this._camera=null;
this._walker=null;
return;
}
},0);
$.cls(D,"Skin","Skin",()=>D.perso$SkinBase,[],S=>class Skin extends S{
$ctor(){
super.$ctor();
this.skinPhysicHeight=30;
this.skinGraphicHeight=40;
this.skinWaterPhysicHeight=55;
this.skinWaterGraphicHeight=60;
this.loadDanceUtil=false;
this.loadSitUtil=false;
return;
}
},0);
}})
