({w:600,h:425,fps:12,bg:52479,classes:{"Map":10},
sym:{"0":{"t":3,"n":1,"f":[[]]},"1":{"t":5,"w":600,"h":425,"u":"/data/media/d5bd7e82e8d8ad31.jpg"},"2":{"t":1,"b":[0,0,600,425],"d":[[[4,1,[20,0,0,20,0,0],0,0],"m0 0 12000 0 0 8500-12000 0 0-8500z"]]},"3":{"t":3,"n":1,"f":[[]]},"4":{"t":3,"n":1,"f":[[{"d":1,"c":2,"m":[1,0,0,1,0,0]},{"d":2,"c":3,"m":[1,0,0,1,0,0],"n":"userContent"}]]},"5":{"t":3,"n":1,"f":[[{"d":1,"c":4,"m":[1,0,0,1,0,0],"n":"plan_5"}]]},"6":{"t":3,"n":1,"f":[[]]},"7":{"t":1,"b":[0,0,600,425],"d":[[[0,16711935,255],"m8630 8165 160 0 38 0 83-17 173-41 9-2 0-125q0-115 52-265 46-135 113-245l26-39q-11-18-11-41 0-64 75-75l418-4 105-30 75-11 265-65 34-5 223-528 245-587q0-31-15-107-15-76-15-111 0-120 40-315 40-195 40-437 10-162 7-229-5-108-72-251-41-90-62-241-19-166-33-239-70-384-297-607-120-117-141-148-60-85-60-205 0-71 31-83 1-22 12-38 19-28 62-29l768 0 95 8 88 8 505 0 38-6-1-150q0-233 60-409 60-175 60-238 0-36-32-282-33-255-35-286-4-90-60-289-47-168-52-259l-52-122q-64-166-116-339-59-201-165-349-43-61-56-92-22-50-22-122 0-55 21-118l746 0 0 8500-12000 0 0-858 170 0q165 34 333 131 99 57 290 188 175 114 329 171l42-3 196 21 193 0 67-8 295 0 420 40 72 7q72-32 283-24l450 0 340 39 183 26 125-13 39-2q18-24 63-30l310 0q21 4 69 1l114-10 207-32 0 236 4040 0 0-215z"],[[0,16776960,255],"m7567 6392q164 0 243 20 62 16 62 42 0 38-50 38l-123-12-121-12-85 12-61 3-62 4-255 0-91-2q-94-2-186-22l-683-1-92-9-263-1-17-4-293 0-115 9-150 1-15 4-130 1-170 31-168 28q-25 0-35-18l-5-19q0-42 135-65l228-33 133-2 17-3 148-2 112-8 325 0 15 3 265 2 90 8 685 2 191 21 79 2 233 0q54-17 209-18zm345 776q0-46 53-38l190 2 46 5 49 0 167-5q47 0 63 23l7 22q0 32-22 37l-131 3 56-5-130 1-122-5-188-1q-38-8-38-39zm-4977 704 685 0q17 1 28 15l9 22-6 19q-10 15-31 19l-685 0q-38-1-38-37 0-36 38-38z"],[[0,16711680,255],"m4590 8144 50-9 720 0 264 4q133 10 193 43l43-7 266-4 230-7 254-19 380 0 601 36 101 0 199-10 455 0 34-6 250 0 0 215-4040 0 0-236z"]]},"8":{"t":3,"n":1,"f":[[{"d":1,"c":7,"m":[1,0,0,1,0,0]}]]},"9":{"t":3,"n":1,"f":[[{"d":1,"c":6,"m":[1,0,0,1,0,0],"n":"environmentMap"},{"d":3,"c":8,"m":[1,0,0,1,0,0],"n":"surfaceMap"}]]},"10":{"t":3,"n":1,"f":[[{"d":1,"c":5,"m":[1,0,0,1,0,0],"n":"graphic"},{"d":3,"c":9,"m":[1,0,0,1,0,0],"n":"physic"}]]}},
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
onInitMap(){
this.camera.physic.addCloudTileColor(16776960);
this.dispatchEvent($.n(D.flash$events$Event,"onMapReady"));
return;
}
onStartMap(){
this.camera.addPreloadList(315);
this.camera.addPreloadList(319);
super.onStartMap();
return;
}
onInteractivEvent(r1){let t0,t1,s0,t2;
b23:{t0=(r1.walker.interactiv==1005);
t1=!t0;
s0=t0;
if(t1){break b23;}
t2=(!!r1.walker.clientControled);
s0=t2;
}
b86:{if(!s0){break b86;}
r1.walker.interactiv=0;
r1.walker.speed.x=0;
r1.walker.speed.y=0;
r1.walker.position.x=135;
r1.walker.position.y=150;
r1.walker.onFloor=false;
this.camera.movePersoToMap(319);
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
r1.walker.interactiv=1005;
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
b90:{if(!r2){break b90;}
if(!(r1.walker.position.x>=this.mapWidth)){if(!(r1.walker.position.x<0)){break b90;}
r1.walker.position.x=(this.mapWidth-1);
this.camera.movePersoToMap(315);
break b90;}
this.camera.teleportToRespawn();
}
return;
}
$ctor(){
super.$ctor();
this.mapWidth=600;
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
