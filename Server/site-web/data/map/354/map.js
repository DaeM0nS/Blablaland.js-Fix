({w:950,h:450,fps:12,bg:52479,classes:{"Map":14},
sym:{"0":{"t":3,"n":1,"f":[[]]},"1":{"t":5,"w":950,"h":425,"u":"/data/media/93dc50448b82a6e1.jpg","a":"/data/media/02f44aab845faf74.png"},"2":{"t":1,"b":[0,0,950,425],"d":[[[4,1,[20,0,0,20,0,0],0,0],"m19000 8500-19000 0 0-8500 19000 0 0 8500z"]]},"3":{"t":3,"n":1,"f":[[]]},"4":{"t":5,"w":708,"h":91,"u":"/data/media/ef2441c46333e083.jpg","a":"/data/media/91a5aa3faefda7e8.png"},"5":{"t":1,"b":[0,0,708,91],"d":[[[4,4,[20,0,0,20,0,0],0,0],"m14160 1820-14160 0 0-1820 14160 0 0 1820z"]]},"6":{"t":3,"n":1,"f":[[{"d":1,"c":5,"m":[1,0,0,1,0,0]}]]},"7":{"t":1,"b":[0,0,950,425],"d":[[[1,[0,0.1812744140625,0.1812744140625,0,474.95,269.5],0,[[0,0,255],[255,0,0]],0],"m19000 8500-19000 0 0-8500 19000 0 0 8500z"]]},"8":{"t":3,"n":1,"f":[[{"d":1,"c":2,"m":[1,0,0,1,0,0]},{"d":2,"c":3,"m":[1,0,0,1,0,0],"n":"userContent"},{"d":4,"c":6,"m":[1,0,0,1,0,334],"fl":[["blur",5,5,1]]},{"d":6,"c":7,"m":[1,0,0,1,0,0]}]]},"9":{"t":3,"n":1,"f":[[{"d":1,"c":8,"m":[1,0,0,1,0,0],"n":"plan_5"}]]},"10":{"t":3,"n":1,"f":[[]]},"11":{"t":1,"b":[0,0,950,425],"d":[[[0,16711935,255],"m14019 6811 60 3 0 5 860 0 0-128 66-69q95-93 272-130 131-27 185-138 32-67 47-86 36-46 98-71 168-66 331 25l119 79q66 48 100 61 162-19 264 3l0-5345-16421 0 0-1020 19000 0 0 8500-19000 0 0-1120 5744 0q3423-585 6715-596l0 295 1560 0 0-268zm1453-18-7 5 3 3 4-8z"],[[0,16776960,255],"m0 3939 0-107q47 16 109 47 115 58 179 119 15 14 16 35 0 20-14 35-14 15-35 16-21 0-36-14l-8-8-30-22q-50-39-117-72-36-18-64-29zm1518-102-38 5q-127-36-246-36-261 0-498 160-120 80-190 166-13 16-33 18-21 2-37-11-16-13-19-33-2-20 11-37 43-53 118-116 153-127 328-190 158-57 320-57 136 0 273 40 20 5 30 24 10 18 5 38-6 19-24 29z"],[[0,16711680,255],"m12459 6784q784-3 1560 27l0 268-1560 0 0-295z"]]},"12":{"t":3,"n":1,"f":[[{"d":1,"c":11,"m":[1,0,0,1,0,0]}]]},"13":{"t":3,"n":1,"f":[[{"d":1,"c":10,"m":[1,0,0,1,0,0],"n":"environmentMap"},{"d":3,"c":12,"m":[1,0,0,1,0,0],"n":"surfaceMap"}]]},"14":{"t":3,"n":1,"f":[[{"d":1,"c":9,"m":[1,0,0,1,0,0],"n":"graphic"},{"d":3,"c":13,"m":[1,0,0,1,0,0],"n":"physic"}]]}},
code($,D){
$.cls(D,"map$mapContent$irwish$Scene","map.mapContent.irwish.Scene",()=>D.flash$events$EventDispatcher,[],S=>class map$mapContent$irwish$Scene extends S{
constructor(){super();this.map=null;this.fxLoader=null;this.fxManager=null}
init(){let r1;
b68:{r1=null;
if(this.map.camera.persistentData.IRWISH_SCENE){this.map.camera.persistentData.IRWISH_SCENE.starter=this;
break b68;}
r1=this.map.camera.getClassByName("fx.FxLoader");
this.fxLoader=$.n(r1);
this.fxLoader.addEventListener("onFxLoaded",$.m(this,"onFxLoaded"));
this.fxLoader.loadFx(24);
}
return;
}
onFxLoaded(r1){
this.fxManager=$.n(this.fxLoader.lastLoad.classRef);
this.fxManager.startScene(this.map,this);
return;
}
dispose(){
b17:{if(!this.fxLoader){break b17;}
this.fxLoader.removeEventListener("onFxLoaded",$.m(this,"onFxLoaded"));
}
return;
}
$ctor(){
super.$ctor();
return;
}
},0);
$.cls(D,"bbl$ExternalSecurity","bbl.ExternalSecurity",()=>D.flash$display$MovieClip,[],S=>class bbl$ExternalSecurity extends S{
$ctor(){
super.$ctor();
return;
}
static _securityInit=undefined;
static securityInit(){
D.flash$system$Security.allowDomain("*.niveau99.com");
D.flash$system$Security.allowDomain("*.blablaland.com");
D.flash$system$Security.allowDomain("niveau99.com");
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
constructor(){super();this.scene=null}
dispose(){
b13:{if(!this.scene){break b13;}
this.scene.dispose();
}
super.dispose();
return;
}
onSceneReady(r1){
this.dispatchEvent($.n(D.flash$events$Event,"onMapReady"));
return;
}
onInitMap(){
this.camera.physic.addCloudTileColor(16776960);
this.scene=$.n(D.map$mapContent$irwish$Scene);
this.scene.addEventListener("onFxReady",$.m(this,"onSceneReady"));
this.scene.map=this;
this.scene.init();
return;
}
onStartMap(){
this.camera.addPreloadList(295);
this.camera.addPreloadList(333);
super.onStartMap();
return;
}
onInteractivEvent(r1){let t0,t1,s0,t2;
b23:{t0=(r1.walker.interactiv==1010);
t1=!t0;
s0=t0;
if(t1){break b23;}
t2=(!!r1.walker.clientControled);
s0=t2;
}
b57:{if(!s0){break b57;}
r1.walker.interactiv=0;
this.camera.movePersoToMap(11,({"POSITION":({"x":429,"y":246})}));
}
return;
}
onFloorEvent(r1){let t0,t1,s0,t2;
b20:{t0=(r1.eventType<40);
t1=!t0;
s0=t0;
if(t1){break b20;}
t2=(!!r1.walker.clientControled);
s0=t2;
}
b52:{if(!s0){break b52;}
if(r1.newColor!=16711680){r1.walker.interactiv=0;
break b52;}
r1.walker.interactiv=1010;
}
super.onFloorEvent(r1);
return;
}
onOverLimitEvent(r1){let r2;
b21:{r2=false;
if(!this.camera){break b21;}
if(!this.camera.haveBlablaland()){break b21;}
r2=true;
}
b32:{if(r1.walker.clientControled){break b32;}
r2=false;
}
b68:{if(!r2){break b68;}
if(!(r1.walker.position.x<0)){break b68;}
r1.walker.position.x=(this.mapWidth-1);
this.camera.movePersoToMap(353);
}
return;
}
$ctor(){
super.$ctor();
this.mapWidth=950;
this.mapHeight=425;
this.horizonHeight=425;
this.lightEffect=false;
this.fogEffect=false;
this.skyLayer=false;
this.rainEffect=false;
return;
}
},0);
}})
