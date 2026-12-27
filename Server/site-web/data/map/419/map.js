({w:950,h:425,fps:12,bg:52479,classes:{"Map":10},
sym:{"0":{"t":3,"n":1,"f":[[]]},"1":{"t":5,"w":950,"h":425,"u":"/data/media/5aa023545ceedfbe.jpg"},"2":{"t":1,"b":[0,0,950,425],"d":[[[4,1,[20,0,0,20,0,0],0,0],"m19000 8500-19000 0 0-8500 19000 0 0 8500z"]]},"3":{"t":3,"n":1,"f":[[]]},"4":{"t":3,"n":1,"f":[[{"d":1,"c":2,"m":[1,0,0,1,0,0]},{"d":2,"c":3,"m":[1,0,0,1,0,0],"n":"userContent"}]]},"5":{"t":3,"n":1,"f":[[{"d":1,"c":4,"m":[1,0,0,1,0,0],"n":"plan_5"}]]},"6":{"t":3,"n":1,"f":[[]]},"7":{"t":1,"b":[0,211.35,694.5,294.95],"d":[[[0,16776960,255],"m13877 4940q18 37 11 47-11 13-68-17-539-279-880-190-222 59-421 194l-249 190-327 233q-264 163-423 150l-316 12q-121 22-230 81-135 73-199 89-109 28-211-22-129-61-211-67-106-8-239 57-131 64-322-51-135-82-472-379-71-62-292-282-188-187-318-289-405-320-880-352-75-12-148-47-78-38-32-50l129 12q161 20 320 61 511 133 821 430 362 347 650 575 273 215 387 252 47 15 105-8 35-13 108-50 147-64 297 31 152 88 317 53 100-22 150-63 46-37 152-76 164-59 288-24 145 42 256 20 106-22 240-116 89-62 393-321 302-245 477-316 126-41 318-33 199 7 412 66 194 54 305 115 83 46 102 85zm-11153-528q148 3 256-38 226-87 319-111 219-56 411-26 377 60 657 47 127-7 417 4 341 13 550 42 397 56 666 14l165-13q51 6-31 33-98 31-300 51-224 23-330 2l-530-40q-381-17-590-17l-345 6q-190 0-285-22-121-29-307-19-197 12-337 62-300 109-420 87-67-13-102-40-37-27 9-34l127 12zm-1207 1398 334 45 146 9q25-3 22 9-2 13-35 17l-160 5-227-15-248-33q-171-15-335 0l-330 41q-170 20-300 2l-384-35 0-118 210 0 293 33 501 20 187-8q147 0 326 28z"]]},"8":{"t":3,"n":1,"f":[[{"d":1,"c":7,"m":[1,0,0,1,0,0]}]]},"9":{"t":3,"n":1,"f":[[{"d":1,"c":6,"m":[1,0,0,1,0,0],"n":"environmentMap"},{"d":3,"c":8,"m":[1,0,0,1,0,0],"n":"surfaceMap"}]]},"10":{"t":3,"n":1,"f":[[{"d":1,"c":5,"m":[1,0,0,1,0,0],"n":"graphic"},{"d":3,"c":9,"m":[1,0,0,1,0,0],"n":"physic"}]]}},
code($,D){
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
onInitMap(){
this.camera.physic.addCloudTileColor(16776960);
this.dispatchEvent($.n(D.flash$events$Event,"onMapReady"));
return;
}
onStartMap(){
this.camera.addPreloadList(420);
this.camera.addPreloadList(418);
this.camera.addPreloadList(402);
super.onStartMap();
return;
}
dispose(){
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
b153:{if(!r2){break b153;}
if(!(r1.walker.position.x>=this.mapWidth)){if(!(r1.walker.position.x<0)){if(!(r1.walker.position.y<0)){if(!(r1.walker.position.y>=this.mapHeight)){break b153;}
r1.walker.position.y=0;
this.camera.movePersoToMap(402);
break b153;}
break b153;}
r1.walker.position.x=(this.mapWidth-1);
this.camera.movePersoToMap(418);
break b153;}
r1.walker.position.x=0;
this.camera.movePersoToMap(420);
}
return;
}
$ctor(){
super.$ctor();
this.gravity=0.6;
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
