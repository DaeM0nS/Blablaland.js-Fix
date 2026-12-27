({w:950,h:425,fps:12,bg:52479,classes:{"Map":11},
sym:{"0":{"t":3,"n":1,"f":[[]]},"1":{"t":5,"w":950,"h":425,"u":"/data/media/4ad3467844aa91fc.jpg","a":"/data/media/725ddb6aff342483.png"},"2":{"t":5,"w":950,"h":425,"u":"/data/media/67d7e598cb0ea396.jpg"},"3":{"t":1,"b":[0,0,950,425],"d":[[[4,2,[20,0,0,20,0,0],0,0],"m19000 8500-19000 0 0-8500 19000 0 0 8500z"],[[4,1,[20,0,0,20,0,0],0,0],"m19000 8500-19000 0 0-8500 19000 0 0 8500z"]]},"4":{"t":3,"n":1,"f":[[]]},"5":{"t":3,"n":1,"f":[[{"d":2,"c":3,"m":[1,0,0,1,0,0]},{"d":3,"c":4,"m":[1,0,0,1,0,0],"n":"userContent"}]]},"6":{"t":3,"n":1,"f":[[{"d":1,"c":5,"m":[1,0,0,1,0,0],"n":"plan_5"}]]},"7":{"t":3,"n":1,"f":[[]]},"8":{"t":1,"b":[0,305.65,950,425],"d":[[[0,16711935,255],"m13640 7940q210-225 260-290 117-149 290-201 86-25 149-21 80 4 143-16 69-23 323-137 335-150 583-196 367-68 722 36 265 78 439 134 47 9 89 0l122-39q163-54 486-59 309-4 504 39 132 29 392 48 229 16 268 32 42 25 18 33l-103 7q-83 0-173 52-96 55-72 108l118 236q93 188 102 224 43 172 170 205l530 0 0 365-19000 0 0-2210 87 0 248-11q302-45 339-59 204-75 412-98 191-21 334 5l166 35 181-15q179-30 481-26 349 4 537 59 176 51 598 80l482 20q189 0 255 140 45 95 160 635 15 49 30 61 30 24 120 24l439 26q391 42 706 139 319 98 534 91 80-2 306-51l208-46 167 6q82 19 186-29 57-26 144-81 40-21 199-51 203-39 440-53 693-43 1321 139 260 87 529 101 254 14 391-41 158-63 394-78 293-18 586 53 224 55 464 75 190 16 271 50 40 17 150 150 0 36 174 123 171 84 266 100 339 58 996 204 116 26 239 2l100-29z"],[[0,16776960,255],"m18165 7355q-92 48-89 98-35-97-42-223l231 17q111 9 145 23 42 25 18 33l-103 7q-75 0-160 45z"]]},"9":{"t":3,"n":1,"f":[[{"d":2,"c":8,"m":[1,0,0,1,0,0]}]]},"10":{"t":3,"n":1,"f":[[{"d":1,"c":7,"m":[1,0,0,1,0,0],"n":"environmentMap"},{"d":3,"c":9,"m":[1,0,0,1,0,0],"n":"surfaceMap"}]]},"11":{"t":3,"n":1,"f":[[{"d":1,"c":6,"m":[1,0,0,1,0,0],"n":"graphic"},{"d":3,"c":10,"m":[1,0,0,1,0,0],"n":"physic"}]]}},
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
this.camera.addPreloadList(408);
this.camera.addPreloadList(406);
this.camera.addPreloadList(424);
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
this.camera.movePersoToMap(424);
break b154;}
r1.walker.position.x=(this.mapWidth-1);
this.camera.movePersoToMap(406);
break b154;}
r1.walker.position.x=0;
this.camera.movePersoToMap(408);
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
