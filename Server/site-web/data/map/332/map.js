({w:950,h:450,fps:12,bg:52479,classes:{"Map":13},
sym:{"0":{"t":3,"n":1,"f":[[]]},"1":{"t":5,"w":950,"h":425,"u":"/data/media/313ed0238904cedf.jpg"},"2":{"t":1,"b":[0,0,950,425],"d":[[[4,1,[20,0,0,20,0,0],0,0],"m19000 8500-19000 0 0-8500 19000 0 0 8500z"]]},"3":{"t":1,"b":[0,0,41.7,41.65],"d":[[[0,12386304,255],"m532 337 1 142q-1 15-12 25l-34 25-8 1-155 0q-10 0-16-7-7-6-7-16l0-155 3-12q4-15 38-27l53-10 93 0q45 0 44 34zm-45 158 0-132q0-20-20-20l-131 0q-8 0-14 6-6 6-6 14l0 132q0 8 6 14l14 6 131 0q9 0 15-6l5-14zm-122-160 96 0q19 0 28 7l13-10 15-13q-10-10-46-10l-65 1-31 2-35 12q-17 7-20 15l45-4z"],[[0,16711680,255],"m487 363 0 132-5 14q-6 6-15 6l-131 0-14-6q-6-6-6-14l0-132q0-8 6-14 6-6 14-6l131 0q20 0 20 20z"],[[0,13893632,255],"m461 335-96 0-45 4q3-8 20-15l35-12 31-2 65-1q36 0 46 10l-15 13-13 10q-9-7-28-7z"],[[2,[-0.025421142578125,0,0,-0.025421142578125,20.85,20.8],0,[[0,16711680,255],[255,16711680,0]],0],"m533 479-1-142q1-34-44-34l-93 0-53 10q-34 12-38 27l-3 12 0 155q0 10 7 16 6 7 16 7l155 0 8-1 34-25q11-10 12-25zm-411-357q122-122 295-122 173 0 295 122 122 122 122 294 0 173-122 295-122 122-295 122-173 0-295-122-122-122-122-295 0-172 122-294z"]]},"4":{"t":3,"n":1,"f":[[{"d":1,"c":3,"m":[1,0,0,1,0,0]}]]},"5":{"t":3,"n":9,"f":[[{"d":1,"c":4,"m":[1,0,0,1,0,0]}],[{"d":1,"mv":1,"x":[1,1,1,0.75,0,0,0,0]}],[{"d":1,"mv":1,"x":[1,1,1,0.5,0,0,0,0]}],[{"d":1,"mv":1,"x":[1,1,1,0.25,0,0,0,0]}],[{"d":1,"mv":1,"x":[1,1,1,0,0,0,0,0]}],[{"d":1,"mv":1,"x":[1,1,1,0.25,0,0,0,0]}],[{"d":1,"mv":1,"x":[1,1,1,0.5,0,0,0,0]}],[{"d":1,"mv":1,"x":[1,1,1,0.75,0,0,0,0]}],[{"d":1,"mv":1,"x":[1,1,1,1,0,0,0,0]}]]},"6":{"t":3,"n":1,"f":[[]]},"7":{"t":3,"n":1,"f":[[{"d":1,"c":2,"m":[1,0,0,1,0,0]},{"d":2,"c":5,"m":[1,0,0,1,273.4,210.4]},{"d":4,"c":6,"m":[1,0,0,1,0,0],"n":"userContent"}]]},"8":{"t":3,"n":1,"f":[[{"d":1,"c":7,"m":[1,0,0,1,0,0],"n":"plan_5"}]]},"9":{"t":3,"n":1,"f":[[]]},"10":{"t":1,"b":[0,0,950,425],"d":[[[0,16711935,255],"m0 0 19000 0 0 140-19000 0 0-140zm0 7690 19000 0 0 810-19000 0 0-810z"]]},"11":{"t":3,"n":1,"f":[[{"d":1,"c":10,"m":[1,0,0,1,0,0]}]]},"12":{"t":3,"n":1,"f":[[{"d":1,"c":9,"m":[1,0,0,1,0,0],"n":"environmentMap"},{"d":3,"c":11,"m":[1,0,0,1,0,0],"n":"surfaceMap"}]]},"13":{"t":3,"n":1,"f":[[{"d":1,"c":8,"m":[1,0,0,1,0,0],"n":"graphic"},{"d":3,"c":12,"m":[1,0,0,1,0,0],"n":"physic"}]]}},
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
constructor(){super();this.ejectorA=null}
onInitMap(){
this.camera.physic.addCloudTileColor(16776960);
this.dispatchEvent($.n(D.flash$events$Event,"onMapReady"));
return;
}
onStartMap(){
this.camera.addPreloadList(331);
this.camera.addPreloadList(334);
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
b102:{if(!r2){break b102;}
if(!(r1.walker.position.x<0)){if(!(r1.walker.position.x>=this.mapWidth)){break b102;}
r1.walker.position.x=0;
this.camera.movePersoToMap(334);
break b102;}
r1.walker.position.x=(this.mapWidth-1);
this.camera.movePersoToMap(331);
}
return;
}
$ctor(){
super.$ctor();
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
