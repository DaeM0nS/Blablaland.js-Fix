({w:950,h:425,fps:12,bg:52479,classes:{"Map":11},
sym:{"0":{"t":3,"n":1,"f":[[]]},"1":{"t":5,"w":950,"h":425,"u":"/data/media/43c5190159af7f7d.jpg","a":"/data/media/d1a9a924aeeff9cf.png"},"2":{"t":5,"w":950,"h":425,"u":"/data/media/67d7e598cb0ea396.jpg"},"3":{"t":1,"b":[0,0,950,425],"d":[[[4,2,[20,0,0,20,0,0],0,0],"m19000 8500-19000 0 0-8500 19000 0 0 8500z"],[[4,1,[20,0,0,20,0,0],0,0],"m19000 8500-19000 0 0-8500 19000 0 0 8500z"]]},"4":{"t":3,"n":1,"f":[[]]},"5":{"t":3,"n":1,"f":[[{"d":2,"c":3,"m":[1,0,0,1,0,0]},{"d":3,"c":4,"m":[1,0,0,1,0,0],"n":"userContent"}]]},"6":{"t":3,"n":1,"f":[[{"d":1,"c":5,"m":[1,0,0,1,0,0],"n":"plan_5"}]]},"7":{"t":3,"n":1,"f":[[]]},"8":{"t":1,"b":[0,299.15,950,425],"d":[[[0,16711935,255],"m552 7181 59 13-23-3q-12 100 40 196-22-47 41-83l25-11-33 16q-63 40-21 96 33 43 114 228 88 175 181 217 49 22 170 111 88 64 200 84l299 14q156-14 251-69 254-146 455-200 106-28 296-136 176-100 289-189 161-136 257-205 172-124 283-130l311 20q213 22 304 5 301-55 450-30l269 19 251-14q183-48 415-81 370-53 520 1 156 56 279 59l216-19 268-44 362-11q170 16 302 1l178-26q70-6 159 21 57 18 216 74 141 46 231 92 93 48 204 133l322 255q224 176 288 210l138 93q75 52 137 52l381-48q340-35 509 23 172 59 307 61l153-11 219-38q208-39 361-42 115-2 254-37l221-8 176 19q34-6 169-64 164-60 339-67 192-9 331 52 254 111 309 132 171 66 226 53 242-57 295-110 200-200 440-220 287-24 817-18 691 8 1023 83 407 92 564 114 187 26 316 1l726-39 1059-31 550 0 0 755-19000 0 0-1387 39 0 54-5q114-24 249 2l113 30q61 31 97 41z"],[[0,16776960,255],"m14164 6101q43-14 98-49 73-37 252-53 240-21 406 53 166 75 420 71 163-3 321-36 608-122 1062-16 386 90 565 106 238 23 434-38 312-97 664-136l289-20 325 0 0 100q-239-16-455-7-307 14-520 79-309 94-561 101-255 8-539-71-273-75-638-77-338-2-627 57-413 88-655 5-185-63-341-71-191-10-379 56-175 62-247 64-29 1-68-19l-103-7q-84 6-152 27-69 22-119 24-47 1-101-14-99-28-342-41-309-15-428 46-116 60-272 63l-183-8-232 28q-211 23-333 2-66-11-441-9-325 3-434-46-133-60-314-72-161-12-261 17-81 24-158 9-59-10-102-39-40-27-159-33-142-8-316 23-164 29-274 34l-161 1-261-2-249 17q-82 23-115 13-38-11 56-62l102-36q130-36 264-38l296 23q171 15 301-17 206-50 282-58 130-13 267 26 128 37 208 31l103-21 55-17q43-15 83-19 128-13 309 65 216 94 256 103 39 10 183 3l237-28q107-14 158 9l97 41q38 11 89 0l129-16 122 13 82 10 81-16 153-11 162-9q40-4 263-87 242-71 417-31 201 45 300 52l153-11 93-24q114-21 218-1l185-6zm-13470 1192-25 11q-63 36-41 83-52-96-40-196l23 3 49 6 146 16q63 12-1 34l-33 12-78 31z"]]},"9":{"t":3,"n":1,"f":[[{"d":1,"c":8,"m":[1,0,0,1,0,0]}]]},"10":{"t":3,"n":1,"f":[[{"d":1,"c":7,"m":[1,0,0,1,0,0],"n":"environmentMap"},{"d":3,"c":9,"m":[1,0,0,1,0,0],"n":"surfaceMap"}]]},"11":{"t":3,"n":1,"f":[[{"d":1,"c":6,"m":[1,0,0,1,0,0],"n":"graphic"},{"d":3,"c":10,"m":[1,0,0,1,0,0],"n":"physic"}]]}},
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
this.camera.addPreloadList(410);
this.camera.addPreloadList(408);
this.camera.addPreloadList(426);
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
b154:{if(!r2){break b154;}
if(!(r1.walker.position.x>=this.mapWidth)){if(!(r1.walker.position.x<0)){if(!(r1.walker.position.y<0)){if(!(r1.walker.position.y>=this.mapHeight)){break b154;}
break b154;}
r1.walker.position.y=(this.mapHeight-1);
this.camera.movePersoToMap(426);
break b154;}
r1.walker.position.x=(this.mapWidth-1);
this.camera.movePersoToMap(408);
break b154;}
r1.walker.position.x=0;
this.camera.movePersoToMap(410);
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
