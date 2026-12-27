({w:750,h:425,fps:12,bg:52479,classes:{"Map":7},
sym:{"0":{"t":3,"n":1,"f":[[]]},"1":{"t":3,"n":1,"f":[[]]},"2":{"t":3,"n":1,"f":[[{"d":1,"c":1,"m":[1,0,0,1,0,0],"n":"userContent"}]]},"3":{"t":3,"n":1,"f":[[{"d":1,"c":2,"m":[1,0,0,1,0,0],"n":"plan_5"}]]},"4":{"t":3,"n":1,"f":[[]]},"5":{"t":3,"n":1,"f":[[]]},"6":{"t":3,"n":1,"f":[[{"d":1,"c":4,"m":[1,0,0,1,0,0],"n":"environmentMap"},{"d":3,"c":5,"m":[1,0,0,1,0,0],"n":"surfaceMap"}]]},"7":{"t":3,"n":1,"f":[[{"d":1,"c":3,"m":[1,0,0,1,0,0],"n":"graphic"},{"d":3,"c":6,"m":[1,0,0,1,0,0],"n":"physic"}]]}},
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
onStartMap(){
this.camera.addPreloadList(513);
this.camera.addPreloadList(511);
this.camera.addPreloadList(514);
return;
}
onOverLimitEvent(r1){let r2,t0,t1,s0,s1,t2,t3;
b21:{r2=false;
if(!this.camera){break b21;}
if(!this.camera.haveBlablaland()){break b21;}
r2=true;
}
b32:{if(r1.walker.clientControled){break b32;}
r2=false;
}
b224:{if(!r2){break b224;}
if(!(r1.walker.position.x>=this.mapWidth)){if(!(r1.walker.position.x<0)){if(!(r1.walker.position.y>=this.mapHeight)){break b224;}
r1.walker.position.y=0;
this.camera.movePersoToMap(514);
break b224;}
b190:{r1.walker.position.x=(this.mapWidth-1);
if(!(Math.random()>=0.2)){this.camera.movePersoToMap(513);
break b190;}
b175:{t2=!(this.camera.mapId==516);
t3=this.camera;
s0=t3;
if(t2){s1=516;
break b175;}
s1=517;
}
s0.movePersoToMap(s1);
}
break b224;}
b111:{r1.walker.position.x=0;
if(!(Math.random()>=0.2)){this.camera.movePersoToMap(511);
break b111;}
b96:{t0=!(this.camera.mapId==516);
t1=this.camera;
s0=t1;
if(t0){s1=516;
break b96;}
s1=517;
}
s0.movePersoToMap(s1);
}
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
