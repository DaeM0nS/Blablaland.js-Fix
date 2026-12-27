({w:750,h:425,fps:12,bg:52479,classes:{"Map":8},
sym:{"0":{"t":3,"n":1,"f":[[]]},"1":{"t":1,"b":[0,130,3000,1100],"d":[[[0,16711935,255],"m57982 3653q336-488 646-1053l1372 0 0 19400-60000 0 0-19386 192 33q504 97 882 217 1049 333 1801 1061 224 215 530 453 799 623 2161 1410 1501 868 2859 1487 1327 605 2994 1794 1318 940 2206 1756 278 254 579 580l504 566q607 691 1017 1010 622 485 1430 720 942 274 2320 274 3011 0 3963 61 525 34 797 99 239 56 374 162 60 47 229 241 162 188 357 333 639 480 2205 1004 22 5 654 318 760 376 1412 651 2203 931 3584 931 1261 0 3911-790 2604-776 5517-2004 3103-1307 5447-2669 313-182 603-359l11-11q1143-1090 2148-1997 1123-1014 1713-1470 830-647 2411-2114 927-861 1195-1104 652-593 1110-966 485-396 866-638zm-1881 5575 0 1710 1 0 0-1711-1 1z"]]},"2":{"t":3,"n":1,"f":[[{"d":1,"c":1,"m":[1,0,0,1,0,0]}]]},"3":{"t":3,"n":1,"f":[[]]},"4":{"t":3,"n":1,"f":[[{"d":1,"c":2,"m":[1,0,0,1,0,0]},{"d":3,"c":3,"m":[1,0,0,1,0,0],"n":"userContent"}]]},"5":{"t":3,"n":1,"f":[[{"d":1,"c":4,"m":[1,0,0,1,0,0],"n":"plan_5"}]]},"6":{"t":3,"n":1,"f":[[]]},"7":{"t":3,"n":1,"f":[[{"d":1,"c":6,"m":[1,0,0,1,0,0],"n":"environmentMap"},{"d":3,"c":2,"m":[1,0,0,1,0,0],"n":"surfaceMap"}]]},"8":{"t":3,"n":1,"f":[[{"d":1,"c":5,"m":[1,0,0,1,0,0],"n":"graphic"},{"d":3,"c":7,"m":[1,0,0,1,0,0],"n":"physic"}]]}},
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
$.cls(D,"map$MapBase","map.MapBase",()=>D.bbl$ExternalSecurity,[],S=>class map$MapBase extends S{
constructor(){super();this.$_mapWidth=NaN;this.$_mapHeight=NaN;this.$_horizonHeight=NaN;this.$_fogEffect=true;this.$_skyLayer=true;this.$_lightEffect=true;this.$_rainEffect=true;this.$_rainEffectVolume=1;this.$_depthScrollEffect=true;this.$_walkSpeed=1;this.$_swimSpeed=1;this.$_jumpStrength=1;this.$_gravity=1;this.graphic=null;this.physic=null;this.camera=null}
get mapWidth(){return this.$_mapWidth}set mapWidth(v){this.$_mapWidth=(+v)}
get mapHeight(){return this.$_mapHeight}set mapHeight(v){this.$_mapHeight=(+v)}
get horizonHeight(){return this.$_horizonHeight}set horizonHeight(v){this.$_horizonHeight=(+v)}
get fogEffect(){return this.$_fogEffect}set fogEffect(v){this.$_fogEffect=(!!v)}
get skyLayer(){return this.$_skyLayer}set skyLayer(v){this.$_skyLayer=(!!v)}
get lightEffect(){return this.$_lightEffect}set lightEffect(v){this.$_lightEffect=(!!v)}
get rainEffect(){return this.$_rainEffect}set rainEffect(v){this.$_rainEffect=(!!v)}
get rainEffectVolume(){return this.$_rainEffectVolume}set rainEffectVolume(v){this.$_rainEffectVolume=(+v)}
get depthScrollEffect(){return this.$_depthScrollEffect}set depthScrollEffect(v){this.$_depthScrollEffect=(!!v)}
get walkSpeed(){return this.$_walkSpeed}set walkSpeed(v){this.$_walkSpeed=(+v)}
get swimSpeed(){return this.$_swimSpeed}set swimSpeed(v){this.$_swimSpeed=(+v)}
get jumpStrength(){return this.$_jumpStrength}set jumpStrength(v){this.$_jumpStrength=(+v)}
get gravity(){return this.$_gravity}set gravity(v){this.$_gravity=(+v)}
dispose(){
return;
}
onInitMap(){
this.dispatchEvent($.n(D.flash$events$Event,"onMapReady"));
return;
}
onStartMap(){
return;
}
onMeteoGenerated(){
return;
}
onNewUser(r1,r2){r2=(r2>>>0);
return;
}
onLostUser(r1,r2){r2=(r2>>>0);
return;
}
onOverLimitEvent(r1){
return;
}
onFloorEvent(r1){
this.executeFxActivity(r1);
return;
}
onEnvironmentEvent(r1){
return;
}
onInteractivEvent(r1){
return;
}
onSocketMessage(r1){
return;
}
onUserFxActivity(r1,r2,r3,r4,r5){r3=(r3>>>0);r4=(!!r4);r5=(!!r5);
return;
}
onMapFxActivity(r1,r2,r3,r4){r2=(r2>>>0);r3=(!!r3);r4=(!!r4);
return;
}
onChangeMapError(r1){let t0,t1,s0,t2;r1=(r1>>>0);
b34:{if(!this.camera){break b34;}
b25:{t0=(!!this.camera.haveBlablaland());
t1=!t0;
s0=t0;
if(t1){break b25;}
t2=(!!this.camera.mainUser);
s0=t2;
}
if(!s0){break b34;}
this.camera.teleportToRespawn();
}
return;
}
executeFxActivity(r1){let r2,t0,t1,s0,t2,t3,t4,t5,t6,t7,t8,t9,t10,t11;
b21:{r2=false;
if(!this.camera){break b21;}
if(!this.camera.haveBlablaland()){break b21;}
r2=true;
}
b36:{t0=(!!r1.certified);
t1=t0;
s0=t0;
if(t1){break b36;}
s0=(!r2);
}
b60:{t2=!s0;
if(t2){break b60;}
t3=(r1.eventType==10);
t4=t3;
s0=t3;
if(t4){break b60;}
t5=(r1.eventType==21);
s0=t5;
}
b73:{if(!s0){break b73;}
r1.walker.landdingFx(r1.lastSpeed);
}
b88:{if(r1.eventType!=40){break b88;}
r1.walker.startWalkFx();
}
b103:{if(r1.eventType!=41){break b103;}
r1.walker.stopWalkFx();
}
b118:{if(r1.eventType!=50){break b118;}
r1.walker.startGrimpeFx();
}
b133:{if(r1.eventType!=51){break b133;}
r1.walker.stopGrimpeFx();
}
b151:{t6=(r1.eventType==60);
t7=!t6;
s0=t6;
if(t7){break b151;}
t8=(!!r1.walker.clientControled);
s0=t8;
}
b161:{if(!s0){break b161;}
r1.walker.startSwimFx();
}
b179:{t9=(r1.eventType==61);
t10=!t9;
s0=t9;
if(t10){break b179;}
t11=(!!r1.walker.clientControled);
s0=t11;
}
b189:{if(!s0){break b189;}
r1.walker.stopSwimFx();
}
return;
}
$ctor(){
super.$ctor();
this.physic.visible=false;
return;
}
},0);
$.cls(D,"Map","Map",()=>D.map$MapBase,[],S=>class Map extends S{
constructor(){super();this.BSBGameMap=null}
dispose(){
b18:{if(!this.BSBGameMap){break b18;}
this.BSBGameMap.onMapDispose();
this.BSBGameMap=null;
}
super.dispose();
return;
}
onFxLoaded(r1){let r2;
b57:{r2=null;
if(!this.camera.persistentData.BSBGAME){r2=$.n(r1.currentTarget.lastLoad.classRef);
this.BSBGameMap=r2.getNewBSBGameMap();
this.camera.persistentData.BSBGAME=this.BSBGameMap;
break b57;}
this.BSBGameMap=this.camera.persistentData.BSBGAME;
}
this.BSBGameMap.currentMap=this;
this.BSBGameMap.init();
return;
}
onNewUser(r1,r2){r2=(r2>>>0);
b15:{if(!this.BSBGameMap){break b15;}
this.BSBGameMap.onNewUser(r1,r2);
}
return;
}
onLostUser(r1,r2){r2=(r2>>>0);
b15:{if(!this.BSBGameMap){break b15;}
this.BSBGameMap.onLostUser(r1,r2);
}
return;
}
onOverLimitEvent(r1){
b14:{if(!this.BSBGameMap){break b14;}
this.BSBGameMap.onOverLimitEvent(r1);
}
return;
}
onUserFxActivity(r1,r2,r3,r4,r5){let t0,t1,s0,t2;r3=(r3>>>0);r4=(!!r4);r5=(!!r5);
b15:{t0=(r3==2);
t1=!t0;
s0=t0;
if(t1){break b15;}
t2=(!!this.BSBGameMap);
s0=t2;
}
b30:{if(!s0){break b30;}
this.BSBGameMap.onUserFxActivity(r1,r2,r4,r5);
}
return;
}
onMapFxActivity(r1,r2,r3,r4){let t0,t1,s0,t2;r2=(r2>>>0);r3=(!!r3);r4=(!!r4);
b15:{t0=(r2==2);
t1=!t0;
s0=t0;
if(t1){break b15;}
t2=(!!this.BSBGameMap);
s0=t2;
}
b28:{if(!s0){break b28;}
this.BSBGameMap.onMapFxActivity(r1,r3,r4);
}
return;
}
onSocketMessage(r1){let r2,r3;
b42:{r2=this.camera.getClassByName("bbl.GlobalProperties");
r3=(r1.message.bitReadUnsignedInt(r2.BIT_SWF_TYPE)>>>0);
if(r3!=2){break b42;}
if(!this.BSBGameMap){break b42;}
this.BSBGameMap.onSocketMessage(r1);
}
return;
}
onStartMap(){
b13:{if(!this.BSBGameMap){break b13;}
this.BSBGameMap.startMap();
}
return;
}
onInitMap(){let r1,r2;
r1=this.camera.getClassByName("fx.FxLoader");
r2=$.n(r1);
r2.addEventListener("onFxLoaded",$.m(this,"onFxLoaded"),false,0,true);
r2.loadFx(101);
return;
}
$ctor(){
super.$ctor();
this.mapWidth=3000;
this.mapHeight=1100;
this.skyLayer=false;
this.lightEffect=false;
this.fogEffect=false;
this.rainEffect=false;
return;
}
},0);
}})
