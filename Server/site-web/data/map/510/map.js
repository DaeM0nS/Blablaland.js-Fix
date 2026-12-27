({w:950,h:450,fps:12,bg:52479,classes:{"Map":14},
sym:{"0":{"t":3,"n":1,"f":[[]]},"1":{"t":5,"w":953,"h":425,"u":"/data/media/7521bb7601690b5d.jpg","a":"/data/media/bd9d88118a280a88.png"},"2":{"t":1,"b":[0,0,953,425],"d":[[[4,1,[20,0,0,20,0,0],0,0],"m0 0 19060 0 0 8500-19060 0 0-8500z"]]},"3":{"t":3,"n":1,"f":[[]]},"4":{"t":5,"w":651,"h":524,"u":"/data/media/17f0105fb3bf1c3b.jpg","a":"/data/media/a9069f4ede0a78eb.png"},"5":{"t":1,"b":[191,-3,951.45,521],"d":[[[1,[0,0.3323211669921875,0.3323211669921875,0,708.45,251.2],0,[[0,0,255],[255,0,0]],0],"m19029 8459-9720 0 0-8459 9720 0 0 8459z"],[[4,4,[20,0,0,20,191,-3],0,0],"m3820-60 13020 0 0 10480-13020 0 0-10480z"]]},"6":{"t":1,"b":[0,0,950,425],"d":[[[1,[0,0.2782440185546875,0.277435302734375,0,474.95,209],0,[[0,0,255],[218,0,109],[255,0,0]],0],"m19000 8500-19000 0 0-8500 19000 0 0 8500z"]]},"7":{"t":3,"n":1,"f":[[{"d":1,"c":6,"m":[1,0,0,1,0,0]}]]},"8":{"t":3,"n":1,"f":[[{"d":1,"c":2,"m":[1,0,0,1,0,0]},{"d":2,"c":3,"m":[1,0,0,1,0,0],"n":"userContent"},{"d":5,"c":5,"m":[1,0,0,1,0,0]},{"d":6,"c":7,"m":[1,0,0,1,0,0],"n":"rainMask"}]]},"9":{"t":3,"n":1,"f":[[{"d":1,"c":8,"m":[1,0,0,1,0,0],"n":"plan_5"}]]},"10":{"t":3,"n":1,"f":[[]]},"11":{"t":1,"b":[-2,267.3,968.5,440.5],"d":[[[0,16711935,255],"m17217 6797q251-149 559-422 193-170 606-610 374-366 618-419l0 96q7 174 101 701 143 800 171 984 202 1289-13 1513-500 20-19299 170l40-2184q515 1 574 8 62 9 1745 18 2217 14 3313 28 1926 26 2521 73 1039 81 4335 187 3408 110 4100 72 291-16 629-215z"]]},"12":{"t":3,"n":1,"f":[[{"d":1,"c":11,"m":[1,0,0,1,0,0]}]]},"13":{"t":3,"n":1,"f":[[{"d":1,"c":10,"m":[1,0,0,1,0,0],"n":"environmentMap"},{"d":3,"c":12,"m":[1,0,0,1,-45.4,196.8],"n":"surfaceMap"}]]},"14":{"t":3,"n":1,"f":[[{"d":1,"c":9,"m":[1,0,0,1,0,0],"n":"graphic"},{"d":3,"c":13,"m":[1,0,0,1,45,-195.95],"n":"physic"}]]}},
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
this.dispatchEvent($.n(D.flash$events$Event,"onMapReady"));
return;
}
dispose(){
return;
}
onStartMap(){
this.camera.addPreloadList(511);
this.camera.addPreloadList(509);
this.camera.addPreloadList(28);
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
b136:{if(!r2){break b136;}
if(!(r1.walker.position.x>=this.mapWidth)){if(!(r1.walker.position.x<0)){if(!(r1.walker.position.y<0)){break b136;}
r1.walker.position.y=(this.mapHeight-1);
this.camera.movePersoToMap(511);
break b136;}
r1.walker.position.x=(this.mapWidth-1);
this.camera.movePersoToMap(509);
break b136;}
r1.walker.position.x=0;
this.camera.movePersoToMap(28);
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
