({w:750,h:425,fps:12,bg:52479,classes:{"Map":14},
sym:{"0":{"t":3,"n":1,"f":[[]]},"1":{"t":5,"w":750,"h":425,"u":"/data/media/38234ae074730727.png"},"2":{"t":1,"b":[0,0,750,425],"d":[[[4,1,[20,0,0,20,0,0],0,0],"m15000 8500-15000 0 0-8500 15000 0 0 8500z"]]},"3":{"t":3,"n":1,"f":[[]]},"4":{"t":5,"w":750,"h":425,"u":"/data/media/3a86a2cc4ee7194b.jpg","a":"/data/media/06c7096c60b345db.png"},"5":{"t":5,"w":5,"h":425,"u":"/data/media/6d704ee81ca39746.png"},"6":{"t":1,"b":[0,0,750,425],"d":[[[4,5,[3000,0,0,20,0,0],0,0],"m15000 8500-15000 0 0-8500 15000 0 0 8500z"],[[4,4,[20,0,0,20,0,0],0,0],"m15000 8500-15000 0 0-8500 15000 0 0 8500z"]]},"7":{"t":3,"n":1,"f":[[{"d":1,"c":2,"m":[1,0,0,1,0,0]},{"d":2,"c":3,"m":[1,0,0,1,0,0],"n":"userContent_A"},{"d":5,"c":6,"m":[1,0,0,1,0,0]}]]},"8":{"t":3,"n":1,"f":[[{"d":1,"c":7,"m":[1,0,0,1,0,0],"n":"plan_5"}]]},"9":{"t":1,"b":[0,0,750,425],"d":[[[0,255,255],"m15000 8500-15000 0 0-8500 15000 0 0 8500z"]]},"10":{"t":3,"n":1,"f":[[{"d":1,"c":9,"m":[1,0,0,1,0,0]}]]},"11":{"t":1,"b":[0,0,750,425],"d":[[[0,16711935,255],"m14000 1000-5000 0 0-1000 6000 0 0 8500-15000 0 0-8500 6500 0 0 500-500 500-5000 0 0 6500 500 500 12000 0 500-500 0-6500z"]]},"12":{"t":3,"n":1,"f":[[{"d":1,"c":11,"m":[1,0,0,1,0,0]}]]},"13":{"t":3,"n":1,"f":[[{"d":1,"c":10,"m":[1,0,0,1,0,0],"n":"environmentMap"},{"d":3,"c":12,"m":[1,0,0,1,0,0],"n":"surfaceMap"}]]},"14":{"t":3,"n":1,"f":[[{"d":1,"c":8,"m":[1,0,0,1,0,0],"n":"graphic"},{"d":3,"c":13,"m":[1,0,0,1,0,0],"n":"physic"}]]}},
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
constructor(){super();this.transport=null}
onInitMap(){
this.camera.physic.addWaterTileColor(255);
this.camera.physic.addCloudTileColor(16776960);
this.dispatchEvent($.n(D.flash$events$Event,"onMapReady"));
return;
}
onStartMap(){
this.camera.addPreloadList(281);
super.onStartMap();
return;
}
onEnvironmentEvent(r1){
b18:{if(r1.newColor!=255){break b18;}
r1.walker.underWater=true;
}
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
b102:{if(!r2){break b102;}
if(!(r1.walker.position.y<35)){break b102;}
r1.walker.underWater=false;
r1.walker.speed.x=0;
r1.walker.speed.y=0;
this.camera.movePersoToMap(281,({"POSITION":({"x":r1.walker.position.x,"y":330})}));
}
return;
}
$ctor(){
super.$ctor();
this.mapWidth=750;
this.mapHeight=425;
this.horizonHeight=425;
this.skyLayer=false;
this.lightEffect=false;
this.rainEffect=false;
this.fogEffect=false;
return;
}
},0);
}})
