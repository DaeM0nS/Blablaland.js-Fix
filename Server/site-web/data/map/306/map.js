({w:600,h:425,fps:12,bg:52479,classes:{"Map":11},
sym:{"0":{"t":3,"n":1,"f":[[]]},"1":{"t":5,"w":600,"h":425,"u":"/data/media/eb2329b4ffc5493d.jpg"},"2":{"t":1,"b":[0,0,600,425],"d":[[[4,1,[20,0,0,20,0,0],0,0],"m0 0 12000 0 0 8500-12000 0 0-8500z"]]},"3":{"t":3,"n":1,"f":[[]]},"4":{"t":3,"n":1,"f":[[{"d":1,"c":2,"m":[1,0,0,1,0,0]},{"d":2,"c":3,"m":[1,0,0,1,0,0],"n":"userContent"}]]},"5":{"t":3,"n":1,"f":[[{"d":1,"c":4,"m":[1,0,0,1,0,0],"n":"plan_5"}]]},"6":{"t":1,"b":[34,60,50,241.5],"d":[[[0,65280,255],"m1000 1200 0 3630-320 0 0-3630 320 0z"]]},"7":{"t":3,"n":1,"f":[[{"d":1,"c":6,"m":[1,0,0,1,0,0]}]]},"8":{"t":1,"b":[0,0,600,425],"d":[[[0,16711935,255],"m10061 3950-76 24-76 11q-23 36-85 53l-356 67-320 0-45-15-395-5-276-84-6-2-30 5q-124-49-336-113-572-164-695-210-89-34-415-88l-389-68-292-72q-60-26-129-47-61-18-112-26l-8-24q-15-48-89-51-75-4-91-49-208 0-248-34-28-56-96-101-49-33-206-63l-179-28q-273-29-386-120-80-65-80-165 0-21 13-50l-122-9-626-1-237-79q-163-60-191-106l-19-7-128-1q-132-2-216-53l-111-86-193 0q-90 8-144 2-21 20-81 22l-145 0-21 8-34 7q-111 0-197-117-66-90-66-133 0-60 44-87 25-14 194-73l69-1 46-4 40 1q102-17 122 15l49 2 49-3 113-2 16-9 111-64 195-150 102-84q63-71 115-118 37-35 117-103l138-144q81-84 165-143 20-14 160-183 61-65 94-74l56-83q40-50 122-126l121-117 171-188 63-100q51-73 111-127 15-14 94-55 67-35 86-67 18-29 65-55l7045 0 0 4305-62-9-233 19q-219 0-396-44-125-30-291-103-221-96-290-121-185-66-393-97l-274 0zm-3289 1517q57-20 204 95 195 153 314 314 284 340 551 534 202 146 345 241 164 108 395 245 43 25 161 115 117 90 196 136 266 157 542 118l360 0 489 71q361 44 647 44l392-25 82 4 71 11 427 5 52-1 0 1126-12000 0 0-8500 1552 0-116 168q-129 175-193 237-21 21-19 94 2 72-44 116-36 35-142 87-115 55-203 75l-269 0q-39 51-163 166l-14 12 7 48q9 74 9 197 0 151-31 381l-49 384 0 735q-27 281-90 635-40 225-40 520 0 108-20 171-20 62-20 116 0 23 53 288 57 285 67 370l14 159 16 171q11 95 10 184 0 66 4 75 6 14 45 12l136-6q189 0 430 50l66 15 274-15 380 0 191 53q155 43 212 43l168-14 249-32 376-4 34-6 836-4q80-15 142-38 58-22 84-26 97-16 543 29 41 13 202 84 93 41 181 41l173-23 177-33 220-70q17 0 93 26l415 0 32-6 710 0 84 2zm-3265-3868-5 6-4 3 6-2 3-7zm-294 288-1 2 1-1 0-1z"],[[0,16776960,255],"m2392 5258-5-20q0-28 105-94l138-84q133-97 325-153 46-13 312 123 270 140 270 194l-7 23q-11 15-35 15l-229-138q-237-139-286-139-32 0-72 28-35 25-81 19-327 245-402 245-23 0-33-19zm3085 56q0 13-7 23-11 15-33 15l-68-32q-64-32-83-32-24 0-142 45l-114 44q-23 0-33-19l-5-20q0-39 111-79l152-46q94 0 163 38 59 33 59 63z"]]},"9":{"t":3,"n":1,"f":[[{"d":1,"c":8,"m":[1,0,0,1,0,0]}]]},"10":{"t":3,"n":1,"f":[[{"d":1,"c":7,"m":[1,0,0,1,0,0],"n":"environmentMap"},{"d":3,"c":9,"m":[1,0,0,1,0,0],"n":"surfaceMap"}]]},"11":{"t":3,"n":1,"f":[[{"d":1,"c":5,"m":[1,0,0,1,0,0],"n":"graphic"},{"d":3,"c":10,"m":[1,0,0,1,0,0],"n":"physic"}]]}},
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
this.camera.addPreloadList(305);
this.camera.addPreloadList(308);
super.onStartMap();
return;
}
onEnvironmentEvent(r1){
b17:{if(r1.newColor!=65280){break b17;}
r1.walker.grimpe=true;
}
b32:{if(r1.lastColor!=65280){break b32;}
r1.walker.grimpe=false;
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
if(!(r1.walker.position.x>=this.mapWidth)){if(!(r1.walker.position.y<0)){break b102;}
r1.walker.position.y=(this.mapHeight-1);
this.camera.movePersoToMap(305);
break b102;}
r1.walker.position.x=0;
this.camera.movePersoToMap(308);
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
