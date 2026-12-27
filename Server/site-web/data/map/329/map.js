({w:600,h:425,fps:12,bg:52479,classes:{"Map":12},
sym:{"0":{"t":3,"n":1,"f":[[]]},"1":{"t":5,"w":600,"h":425,"u":"/data/media/32230f67e765c209.jpg"},"2":{"t":1,"b":[0,0,600,425],"d":[[[4,1,[20,0,0,20,0,0],0,0],"m0 0 12000 0 0 8500-12000 0 0-8500z"]]},"3":{"t":3,"n":1,"f":[[]]},"4":{"t":3,"n":1,"f":[[{"d":1,"c":2,"m":[1,0,0,1,0,0]}]]},"5":{"t":3,"n":1,"f":[[{"d":1,"c":2,"m":[1,0,0,1,0,0]},{"d":2,"c":3,"m":[1,0,0,1,0,0],"n":"userContent"},{"d":4,"c":4,"m":[1,0,0,1,0,0],"x":[1,1,1,0.5,0,0,0,0]}]]},"6":{"t":3,"n":1,"f":[[{"d":1,"c":5,"m":[1,0,0,1,0,0],"n":"plan_5"}]]},"7":{"t":1,"b":[0,0,600,425],"d":[[[0,255,255],"m0 8500 0-8500 12000 0 0 8500-12000 0z"]]},"8":{"t":3,"n":1,"f":[[{"d":1,"c":7,"m":[1,0,0,1,0,0]}]]},"9":{"t":1,"b":[0,0,600,425],"d":[[[0,16711935,255],"m11391 1083-53-64q-30-32-47-70l-27-71q-36-96-41-143-3-22-26-82l-22-58q0-49 47-152 46-104 46-140l-5-100-4-68-3-14 2-23-1-14 1-16-5-49 2-14 0-5 745 0 0 8500-12000 0 0-8500 1686 0-6 22q-8 17-8 53 0 38 35 244 35 206 35 279 0 112-65 312-37 114-53 187l11 30 12 105q6 68 5 210l5 154q0 33 10 109l10 112-15 271q0 11 43 106 42 96 42 163 0 26-37 111-38 85-38 178 0 71 48 139 58 84 67 115l36 125q19 76 19 131l-7 127q0 27-29 61l-59 63q-16 18-75 121 0 53-8 129l-17 143q-15 158-15 272 0 42 17 224 19 201 33 254 21 80 90 237 19 43 85 129l12-11q37-29 101-30l370 0q688 103 1183 481 209 160 343 342 60 82 99 160l10 13 22 60 25 80 18 55q86 227 126 390 23 95 40 202l27 78q92 274 92 607l1 278q-14 196-71 247l9 9 5 6q7-4 16-7 67-21 270-21 103 0 130 18 41 29 86 38 73 15 154 54l81 35q170 0 365-82 228-97 339-113l520 0 210 75q157 51 233 51l253-33 279-33q120 0 186 38 65 38 95 38 52 0 364-96 70 0 155 55l81 61 90 0q105-30 175-89 46-39 102-118 64-89 99-124 67-68 164-109 132-56 443 156l151 111 156-7q105-7 457-90 230-37 284 34 94-10 186-2 113 9 158 36l59 3q26 0 74-104 66-143 71-150 38-57 171-140 51-31 84-43l7-95 0-270q14-54 105-123l143-112 45-59q28-41 50-63l20-33q6-14 15-23-39-86-80-258l-68-345q0-78 21-140l59-162q16-49 81-150 26-38 49-63 1-32 11-56l-15-38-65-182-62-142q-59-136-59-164 0-160 170-325 47-46 87-68 43-68 43-81 0-97-62-148-63-51-63-140 0-36 7-61-18-32-30-90-54-252-77-322-47-142-66-227-24-112-24-221 0-72 103-257l45-65 37-62q9-31 22-47l15-42q18-47 38-76l12-38 9-24q-25-40-46-126l-30-161q0-105 18-144l11-36q7-26 16-36l2-1q-25-55-100-179l-46-80q-20-20-38-56l-28-79 1-28-1-4 1-9-1-16q0-113 52-182 6-59 48-122l50-62-51-149z"]]},"10":{"t":3,"n":1,"f":[[{"d":1,"c":9,"m":[1,0,0,1,0,0]}]]},"11":{"t":3,"n":1,"f":[[{"d":1,"c":8,"m":[1,0,0,1,0,0],"n":"environmentMap"},{"d":3,"c":10,"m":[1,0,0,1,0,0],"n":"surfaceMap"}]]},"12":{"t":3,"n":1,"f":[[{"d":1,"c":6,"m":[1,0,0,1,0,0],"n":"graphic"},{"d":3,"c":11,"m":[1,0,0,1,0,0],"n":"physic"}]]}},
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
this.camera.addPreloadList(328);
super.onStartMap();
return;
}
onEnvironmentEvent(r1){let t0,t1,s0,t2,t3,t4,t5,t6,t7,t8;
b20:{t0=(r1.newColor==65280);
t1=t0;
s0=t0;
if(t1){break b20;}
t2=(r1.newColor==65456);
s0=t2;
}
b30:{if(!s0){break b30;}
r1.walker.grimpe=true;
}
b48:{t3=(r1.lastColor==65280);
t4=t3;
s0=t3;
if(t4){break b48;}
t5=(r1.lastColor==65456);
s0=t5;
}
b58:{if(!s0){break b58;}
r1.walker.grimpe=false;
}
b77:{t6=(r1.newColor==255);
t7=!t6;
s0=t6;
if(t7){break b77;}
t8=(!r1.walker.underWater);
s0=t8;
}
b87:{if(!s0){break b87;}
r1.walker.underWater=true;
}
b103:{if(r1.lastColor!=255){break b103;}
r1.walker.underWater=false;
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
b68:{if(!r2){break b68;}
if(!(r1.walker.position.y<0)){break b68;}
r1.walker.position.y=(this.mapHeight-1);
this.camera.movePersoToMap(328);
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
