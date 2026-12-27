({w:600,h:425,fps:12,bg:52479,classes:{"Map":10},
sym:{"0":{"t":3,"n":1,"f":[[]]},"1":{"t":5,"w":600,"h":425,"u":"/data/media/ae2339dca29446c9.jpg"},"2":{"t":1,"b":[0,0,600,425],"d":[[[4,1,[20,0,0,20,0,0],0,0],"m0 0 12000 0 0 8500-12000 0 0-8500z"]]},"3":{"t":3,"n":1,"f":[[]]},"4":{"t":3,"n":1,"f":[[{"d":1,"c":2,"m":[1,0,0,1,0,0]},{"d":2,"c":3,"m":[1,0,0,1,0,0],"n":"userContent"}]]},"5":{"t":3,"n":1,"f":[[{"d":1,"c":4,"m":[1,0,0,1,0,0],"n":"plan_5"}]]},"6":{"t":3,"n":1,"f":[[]]},"7":{"t":1,"b":[0,0,600,425],"d":[[[0,16711935,255],"m11259 6625 6 0 0-103 10-301q0-126 60-225 30-50 60-75l-20-85q-20-75-20-146 0-115 60-238 60-123 60-220 0-120-65-206-65-87-65-136 0-60 23-123 6-37 19-95 25-110 25-171 0-183-102-361-53-92-71-139-32-85-32-186l0-71 16-104q4-24 26-54l-2-72 10-214q0-75-35-306l-5-32q-30-92-30-173l5-72-5-156q0-102 29-203l29-110q0-50-41-151-42-101-42-167 0-56 8-88l-8-32-9-25-11-64q0-43 14-79l-2-18 1-9-8-27q-26-108-37-126-16-25-155-87-82-37-111-63l-44-18q-70-31-98-36l-192-33q-101-16-170-73-40-34-77-92-14-22-53-48l-57-37-100-90q-56-44-161-43l-134-4-85-38-60-27q-56 0-181 45-125 44-170 44-48 0-156-50-101-47-151-40l-340 0-127-9-208-1-83-18-100-29q-111-62-126-62l-135 19-141 25q-29 4-40 23-9 17-55 18l-76 10-47 7q-19 17-70 17-16 0-48-16l-37-21-50 0-47 2-12-5-16-5-167 30-263 30-559-79-148 0q-104 17-306 84-164 54-309 60l-155 0q-97-9-143-29-46 12-105 33l-167 66-135 0q-113 6-209-76-53-45-70-56-41-25-88-22l-218-1-64-5-44 0q-94 0-207-45-53-21-80-39l-54 22q-138 57-259 57l-47 0 0 4243-300 0 0-4244-85 11-8 0-29 43-67 97q-38 54-86 93-41 33-208 67l-209 43-217 57-191 35 0 3918-320 0 0-3937-112-25-170-40-160 2-22 13q-51 38-103 97-77 88-168 220-38 39-157 99-91 46-181 81-225 88-315 109-96 23-250 23l-30-2-12 4 0-1764 12000 0 0 8500-12000 0 0-1875 1645 0 0-1125 355 0 0 1125 1100 0 0-1125 340 0 0 1125 6969 0 0 235 850 0 0-235z"],[[0,16711680,255],"m10409 6625 850 0 0 235-850 0 0-235z"]]},"8":{"t":3,"n":1,"f":[[{"d":1,"c":7,"m":[1,0,0,1,0,0]}]]},"9":{"t":3,"n":1,"f":[[{"d":1,"c":6,"m":[1,0,0,1,0,0],"n":"environmentMap"},{"d":3,"c":8,"m":[1,0,0,1,0,0],"n":"surfaceMap"}]]},"10":{"t":3,"n":1,"f":[[{"d":1,"c":5,"m":[1,0,0,1,0,0],"n":"graphic"},{"d":3,"c":9,"m":[1,0,0,1,0,0],"n":"physic"}]]}},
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
this.dispatchEvent($.n(D.flash$events$Event,"onMapReady"));
return;
}
onStartMap(){
this.camera.addPreloadList(298);
super.onStartMap();
return;
}
onInteractivEvent(r1){let t0,t1,s0,t2;
b23:{t0=(r1.walker.interactiv==1010);
t1=!t0;
s0=t0;
if(t1){break b23;}
t2=(!!r1.walker.clientControled);
s0=t2;
}
b77:{if(!s0){break b77;}
r1.walker.interactiv=0;
r1.walker.speed.x=0;
r1.walker.speed.y=0;
r1.walker.position.x=45;
r1.walker.position.y=327;
r1.walker.onFloor=false;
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
r1.walker.interactiv=1010;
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
b68:{if(!r2){break b68;}
if(!(r1.walker.position.x<0)){break b68;}
r1.walker.position.x=(this.mapWidth-1);
this.camera.movePersoToMap(298);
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
