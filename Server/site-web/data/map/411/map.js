({w:950,h:425,fps:12,bg:52479,classes:{"Map":11},
sym:{"0":{"t":3,"n":1,"f":[[]]},"1":{"t":5,"w":950,"h":425,"u":"/data/media/abd2ca157b543576.jpg","a":"/data/media/e94ed02be0176f12.png"},"2":{"t":5,"w":950,"h":425,"u":"/data/media/67d7e598cb0ea396.jpg"},"3":{"t":1,"b":[0,0,950,425],"d":[[[4,2,[20,0,0,20,0,0],0,0],"m19000 8500-19000 0 0-8500 19000 0 0 8500z"],[[4,1,[20,0,0,20,0,0],0,0],"m19000 8500-19000 0 0-8500 19000 0 0 8500z"]]},"4":{"t":3,"n":1,"f":[[]]},"5":{"t":3,"n":1,"f":[[{"d":2,"c":3,"m":[1,0,0,1,0,0]},{"d":3,"c":4,"m":[1,0,0,1,0,0],"n":"userContent"}]]},"6":{"t":3,"n":1,"f":[[{"d":1,"c":5,"m":[1,0,0,1,0,0],"n":"plan_5"}]]},"7":{"t":3,"n":1,"f":[[]]},"8":{"t":1,"b":[0,312.25,950,425],"d":[[[0,16711935,255],"m12955 6940q137-33 470-57l650-23q285 0 679-48 312-38 521-82l417-81q296-47 548-44 345 4 567-5 290-12 458-50 154-35 317-52l253-23 182-21q124-24 230-86 128-72 321-105l167-18 265 0 0 2255-19000 0 0-1545 175 0 258-7q294-16 472-63 567-149 679-171 543-107 976-59 425 47 728 11 170-20 442-71l299-40 419-46q574-49 1017 11l884 109q421 54 696 121l783 220q487 139 637 145 342 13 570 150 86 52 176 61l169-11q129-22 211-22 145 0 289 52 140 51 243 39 63-8 202-44l413-84q329-61 532-61 189 0 308-62l92-52q56-28 115-41 154-32 329-44 195-14 351 4 143 16 258-4l232-56z"]]},"9":{"t":3,"n":1,"f":[[{"d":1,"c":8,"m":[1,0,0,1,0,0]}]]},"10":{"t":3,"n":1,"f":[[{"d":1,"c":7,"m":[1,0,0,1,0,0],"n":"environmentMap"},{"d":3,"c":9,"m":[1,0,0,1,0,0],"n":"surfaceMap"}]]},"11":{"t":3,"n":1,"f":[[{"d":1,"c":6,"m":[1,0,0,1,0,0],"n":"graphic"},{"d":3,"c":10,"m":[1,0,0,1,0,0],"n":"physic"}]]}},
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
this.camera.addPreloadList(412);
this.camera.addPreloadList(410);
this.camera.addPreloadList(428);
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
this.camera.movePersoToMap(428);
break b154;}
r1.walker.position.x=(this.mapWidth-1);
this.camera.movePersoToMap(410);
break b154;}
r1.walker.position.x=0;
this.camera.movePersoToMap(412);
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
