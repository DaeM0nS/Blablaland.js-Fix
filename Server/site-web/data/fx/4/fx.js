({w:550,h:400,fps:25,bg:10066329,classes:{"FxManager":9,"AmbLave":8,"LaveA":7,"LaveB":6,"LaveC":5,"LaveD":4,"PlipA":3,"PlipB":2,"PlipC":1},
sym:{"0":{"t":3,"n":1,"f":[[]]},"1":{"t":6,"u":"/data/media/70f8a6174a3f5b2d.mp3","s":0.6531},"2":{"t":6,"u":"/data/media/44ee76d9f922a3f2.mp3","s":0.4441},"3":{"t":6,"u":"/data/media/879da43a29e3a8c9.mp3","s":1.0188},"4":{"t":6,"u":"/data/media/31429518d8914d81.mp3","s":0.4329},"5":{"t":6,"u":"/data/media/be5c93110c9a8423.mp3","s":0.3995},"6":{"t":6,"u":"/data/media/10b09c34003992f3.mp3","s":0.5808},"7":{"t":6,"u":"/data/media/1a9b5b246f15abee.mp3","s":0.6658},"8":{"t":6,"u":"/data/media/94b6b4680990ac6a.mp3","s":4.134},"9":{"t":3,"n":1,"f":[[]]}},
code($,D){
$.cls(D,"AmbLave","AmbLave",()=>D.flash$media$Sound,[],S=>class AmbLave extends S{
$ctor(){
super.$ctor();
return;
}
},0);
$.cls(D,"LaveA","LaveA",()=>D.flash$media$Sound,[],S=>class LaveA extends S{
$ctor(){
super.$ctor();
return;
}
},0);
$.cls(D,"LaveB","LaveB",()=>D.flash$media$Sound,[],S=>class LaveB extends S{
$ctor(){
super.$ctor();
return;
}
},0);
$.cls(D,"LaveC","LaveC",()=>D.flash$media$Sound,[],S=>class LaveC extends S{
$ctor(){
super.$ctor();
return;
}
},0);
$.cls(D,"LaveD","LaveD",()=>D.flash$media$Sound,[],S=>class LaveD extends S{
$ctor(){
super.$ctor();
return;
}
},0);
$.cls(D,"PlipA","PlipA",()=>D.flash$media$Sound,[],S=>class PlipA extends S{
$ctor(){
super.$ctor();
return;
}
},0);
$.cls(D,"PlipB","PlipB",()=>D.flash$media$Sound,[],S=>class PlipB extends S{
$ctor(){
super.$ctor();
return;
}
},0);
$.cls(D,"PlipC","PlipC",()=>D.flash$media$Sound,[],S=>class PlipC extends S{
$ctor(){
super.$ctor();
return;
}
},0);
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
$.cls(D,"fx$FxBase","fx.FxBase",()=>D.bbl$ExternalSecurity,[],S=>class fx$FxBase extends S{
constructor(){super();this.walker=null;this.camera=null;this.$_fxSid=0;this.$_fxId=0;this.$_endCause=0;this.skinGraphicLinkList=null}
get fxSid(){return this.$_fxSid}set fxSid(v){this.$_fxSid=(v>>>0)}
get fxId(){return this.$_fxId}set fxId(v){this.$_fxId=(v>>>0)}
get endCause(){return this.$_endCause}set endCause(v){this.$_endCause=(v>>>0)}
dispose(){
return;
}
getClassByName(r1){r1=$.s(r1);
return D.flash$utils$getDefinitionByName(r1);
}
initFx(r1){
return;
}
addSkinGraphic(r1){
this.skinGraphicLinkList.push(r1);
return;
}
removeSkinGraphic(r1){let r2;
r2=(0>>>0);
l37:for(;;){if(r2<this.skinGraphicLinkList.length){b33:{if($.g(this.skinGraphicLinkList,r2)!=r1){break b33;}
this.skinGraphicLinkList.splice(r2,1);
r2=((r2-1)>>>0);
}
r2=((+r2+1)>>>0);
continue l37;}
return;
}}
$ctor(){
super.$ctor();
this.skinGraphicLinkList=[];
this.fxSid=0;
this.fxId=0;
return;
}
},0);
$.cls(D,"FxManager","FxManager",()=>D.fx$FxBase,[],S=>class FxManager extends S{
$ctor(){
super.$ctor();
return;
}
},0);
}})
