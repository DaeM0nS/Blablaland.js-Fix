({w:550,h:400,fps:25,bg:10066329,classes:{"FxManager":2,"ChutteEau":1},
sym:{"0":{"t":3,"n":1,"f":[[]]},"1":{"t":6,"u":"/data/media/60c7e1f9f26505ac.mp3","s":3.5004},"2":{"t":3,"n":1,"f":[[]]}},
code($,D){
$.cls(D,"ChutteEau","ChutteEau",()=>D.flash$media$Sound,[],S=>class ChutteEau extends S{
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
