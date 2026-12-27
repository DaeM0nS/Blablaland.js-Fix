({w:950,h:450,fps:12,bg:52479,classes:{"Map":15},
sym:{"0":{"t":3,"n":1,"f":[[]]},"1":{"t":1,"b":[743,275.3,950.3,425.9],"d":[[[0,8341023,255],"m15340 8385-480-40q103-426 215-858 223-863 265-888 41-25 1858-561l1808-532-6 2993-2247 19-1160-280-253 147z"]]},"2":{"t":1,"b":[0,0,207,126.6],"d":[[[1,[0.1263427734375,0,0,-0.1263427734375,103.5,63.3],0,[[0,0,255],[255,0,255]],0],"m480 2399-480-40q103-426 215-858 223-863 265-888 41-25 1845-321l1795-292 20 2513-2247 19-1160-280-253 147z"]]},"3":{"t":3,"n":1,"f":[[{"d":1,"c":2,"m":[1,0,0,1,0,0]}]]},"4":{"t":5,"w":709,"h":377,"u":"/data/media/3547c68a321454dd.jpg","a":"/data/media/0236cbcbc60f1700.png"},"5":{"t":1,"b":[244.05,50.6,953.05,427.6],"d":[[[4,4,[20,0,0,20,244.05,50.6],0,0],"m4881 1012 14180 0 0 7540-14180 0 0-7540z"]]},"6":{"t":3,"n":1,"f":[[]]},"7":{"t":1,"b":[0,0,950,425],"d":[[[1,[0,0.2782440185546875,0.277435302734375,0,474.95,209],0,[[0,0,255],[218,0,109],[255,0,0]],0],"m19000 8500-19000 0 0-8500 19000 0 0 8500z"]]},"8":{"t":3,"n":1,"f":[[{"d":1,"c":7,"m":[1,0,0,1,0,0]}]]},"9":{"t":3,"n":1,"f":[[{"d":1,"c":1,"m":[1,0,0,1,0,0]},{"d":2,"c":3,"m":[1,0,0,1,743,299.3],"x":[1,1,1,0.5,0,0,0,0],"bl":"layer"},{"d":4,"c":5,"m":[1,0,0,1,0,0]},{"d":5,"c":6,"m":[1,0,0,1,0,0],"n":"userContent"},{"d":7,"c":8,"m":[1,0,0,1,0,0],"n":"rainMask"}]]},"10":{"t":3,"n":1,"f":[[{"d":1,"c":9,"m":[1,0,0,1,0,0],"n":"plan_5"}]]},"11":{"t":3,"n":1,"f":[[]]},"12":{"t":1,"b":[242.25,0.6,950,426.6],"d":[[[0,16776960,255],"m4924 7497-79-61 710-903 12-5q636-258 1361-605 1446-691 1968-1165 61-180 449-424 364-228 923-456 560-227 1146-385 624-167 1115-210 574-201 922-441 291-201 570-541 262-321 824-629 244-133 441-201 207-71 296-46l75 22q1208 364 2061 430 647 51 1047-72l29 95q-411 127-1072 77-868-65-2094-434l-74-22q-64-18-247 48-183 66-406 186-545 295-803 609-283 346-588 557-366 253-954 459l-6 2-6 0q-480 41-1081 200-600 158-1184 398-550 226-901 449-351 222-390 370l-4 14-11 10q-514 474-1904 1146-724 350-1452 647l-693 881z"],[[0,16711917,255],"m19000 8532-220 0 0-8520 220 0 0 8520z"]]},"13":{"t":3,"n":1,"f":[[{"d":2,"c":12,"m":[1,0,0,1,0,0]}]]},"14":{"t":3,"n":1,"f":[[{"d":1,"c":11,"m":[1,0,0,1,0,0],"n":"environmentMap"},{"d":3,"c":13,"m":[1,0,0,1,425,0],"n":"surfaceMap"}]]},"15":{"t":3,"n":1,"f":[[{"d":1,"c":10,"m":[1,0,0,1,0,0],"n":"graphic"},{"d":3,"c":14,"m":[1,0,0,1,-426,0],"n":"physic"}]]}},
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
b38:{if(!this.camera){break b38;}
b28:{t0=(!!this.camera.haveBlablaland());
t1=!t0;
s0=t0;
if(t1){break b28;}
t2=(!!this.camera.mainUser);
s0=t2;
}
if(!s0){break b38;}
this.camera.teleportToRespawn();
}
return;
}
executeFxActivity(r1){let r2,t0,t1,s0,t2,t3,t4,t5,t6,t7,t8,t9,t10,t11;
b23:{r2=false;
if(!this.camera){break b23;}
if(!this.camera.haveBlablaland()){break b23;}
r2=true;
}
b38:{t0=(!!r1.certified);
t1=t0;
s0=t0;
if(t1){break b38;}
s0=(!r2);
}
b62:{t2=!s0;
if(t2){break b62;}
t3=(r1.eventType==10);
t4=t3;
s0=t3;
if(t4){break b62;}
t5=(r1.eventType==21);
s0=t5;
}
b75:{if(!s0){break b75;}
r1.walker.landdingFx(r1.lastSpeed);
}
b90:{if(r1.eventType!=40){break b90;}
r1.walker.startWalkFx();
}
b105:{if(r1.eventType!=41){break b105;}
r1.walker.stopWalkFx();
}
b120:{if(r1.eventType!=50){break b120;}
r1.walker.startGrimpeFx();
}
b135:{if(r1.eventType!=51){break b135;}
r1.walker.stopGrimpeFx();
}
b153:{t6=(r1.eventType==60);
t7=!t6;
s0=t6;
if(t7){break b153;}
t8=(!!r1.walker.clientControled);
s0=t8;
}
b163:{if(!s0){break b163;}
r1.walker.startSwimFx();
}
b181:{t9=(r1.eventType==61);
t10=!t9;
s0=t9;
if(t10){break b181;}
t11=(!!r1.walker.clientControled);
s0=t11;
}
b191:{if(!s0){break b191;}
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
this.camera.addPreloadList(512);
this.camera.addPreloadList(510);
super.onStartMap();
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
b124:{if(!r2){break b124;}
if(!(r1.walker.position.x<0)){if(!(r1.walker.position.y>=this.mapHeight)){if(!(r1.walker.position.x>=this.mapWidth)){break b124;}
this.camera.teleportToRespawn();
break b124;}
r1.walker.position.y=0;
this.camera.movePersoToMap(510);
break b124;}
r1.walker.position.x=(this.mapWidth-1);
this.camera.movePersoToMap(512);
}
return;
}
$ctor(){
super.$ctor();
this.mapWidth=950;
this.mapHeight=425;
this.horizonHeight=425;
return;
}
},0);
}})
