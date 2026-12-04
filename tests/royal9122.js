'use strict';
const assert=require('node:assert/strict');
const {E}=require('./hardcore-isolation').gameContext();
const R=E.ROYAL920,S=E.ROYAL858;
const freshLife=E.createLife({mode:'world',country:'GB',seed:9123,year:2000,gender:'F'});
const freshHouse=R.house(freshLife,'GB');
assert.equal(freshHouse.name,'Nhà Windsor');
assert.equal(freshHouse.windsorScenario9122,true);
const l=E.createLife({mode:'world',country:'GB',seed:9122,year:1970,gender:'M'});
Object.assign(l,{age:56,birthYear:1970,country:'GB',city:'London',royalDate858:'2026-12-01',alive:true});
l.flags.royal={c:'GB',tier:'direct',role920:'working'};
l.flags.royal920={v:1,houses:{},met:{},ledger:[],rel:{}};
function member(id,parent,sex,by,extra){return Object.assign({id,name:id,parent,sex,by,alive:true,titles:[],religion837:'Anh giáo'},extra||{});}
const h={cc:'GB',name:'Nhà Windsor',seat:'queen',founder837:'queen',windsorScenario9122:true,members:[
  member('queen',null,'F',1926,{titles:[{key:'sovereign',at:1952}]}),
  member('charles','queen','M',1948),member('anne','queen','F',1950),
  member('william','charles','M',1982),member('harry','charles','M',1984),
  member('george','william','M',2013),member('charlotte','william','F',2015),member('louis','william','M',2018),
  member('archie','harry','M',2019),member('lilibet','harry','F',2021),
  member('a','anne','F',1980),member('b','a','F',2022),
  member('g5','george','M',2025,{name:'Edward'}),member('c5','charlotte','F',2025,{name:'Louise'}),member('a5','archie','M',2025,{name:'Oliver'}),member('a6','a5','F',2026,{name:'Alice'})
]};
R.st(l).houses.GB=h;S.sync(l,h,'test');
const p=id=>R.byId(h,id),v=id=>S.identity(l,h,p(id));
assert.equal(v('george').windsorBranch9122,'direct');
assert.equal(v('charlotte').style,'Vương gia Điện hạ');
assert.match(S.nameFor(l,h,p('charlotte'),'ceremony'),/^Vương gia Điện hạ, Vương nữ /);
assert.equal(v('archie').windsorBranch9122,'cadet');
assert.match(v('archie').officialTitle,/Tiểu Huân tước/);
assert.equal(v('archie').style,null);
assert.equal(v('b').windsorBranch9122,'cadet');
assert.equal(v('g5').windsorBranch9122,'lineal');
assert.equal(v('c5').windsorBranch9122,'junior');
assert.equal(v('a5').windsorBranch9122,'common');
assert.equal(v('a6').windsorBranch9122,'common');
assert.equal(v('a5').titles.length,0);
assert(v('a5').position>0&&v('a5').royalDescendant9122);
assert.equal(v('a5').names.house,'Nhà Windsor');
assert.equal(v('a5').names.legalSurname,'Mountbatten-Windsor');
assert.equal(S.canAwardFamilyOrder9122(l,h,p('charlotte')),true);
for(const id of ['george','lilibet','b'])assert.equal(S.canAwardFamilyOrder9122(l,h,p(id)),false);
assert(S.awardFamilyOrder9122(l,h,p('charlotte')));
assert.match(S.nameFor(l,h,p('charlotte'),'ceremony'),/Huân chương Gia tộc Vương thất của Nữ vương queen/);
assert.equal(S.awardFamilyOrder9122(l,h,p('charlotte')),false);
for(const mode of ['traditional','heritage','free']){
  const input=S.suggestName9122(l,h,p('a5'),mode);
  assert(input&&input.given.length>1&&input.legalSurname.split('-').length<=2);
  assert(S.setNames(l,h,p('a5'),input).ok);
}
assert.equal(R.lineOf(l,h,p('a5'))>0,true);
const before=JSON.stringify(h);
S.sync(l,h,'same year');
assert.equal(JSON.stringify(h),before);
const ordinary=S.commonNameSuggestions9122(Object.assign({},l,{name:'Arthur Jones',partner:{name:'Diana Smith'},sex:'M',fam:{fName:'George Jones',mName:'Elizabeth Brown'}}),{name:'Oliver',sex:'M',parentId:'kid1'});
assert.equal(ordinary.length,3);
assert.equal(ordinary[2].name.split(' ').slice(-1)[0],'Jones-Smith');
l.age=66;l.royalDate858='2036-12-01';
h.members.push(member('georgeSp',null,'F',2014,{name:'Emma',spouse:'george'}),member('charlotteSp',null,'M',2014,{name:'James',spouse:'charlotte'}),member('louisSp',null,'F',2018,{name:'Anne',spouse:'louis'}));
p('george').spouse='georgeSp';p('charlotte').spouse='charlotteSp';p('louis').spouse='louisSp';S.sync(l,h,'weddings');
assert(S.canChooseMarriageTitle9122(l,h,p('george')));
assert(S.chooseMarriageTitle9122(l,h,p('george'),'peer'));
assert(v('george').titles.some(x=>x.key==='duke'&&x.scenario));
assert(S.chooseMarriageTitle9122(l,h,p('charlotte'),'peer'));
assert(v('charlotte').titles.some(x=>x.key==='earl'&&x.scenario));
assert(S.chooseMarriageTitle9122(l,h,p('louis'),'free'));
assert.equal(v('louis').style,null);
assert.match(v('louis').officialTitle,/Vương tử/);
assert.equal(S.chooseMarriageTitle9122(l,h,p('louis'),'peer'),false);
p('queen').alive=false;l.age=67;l.royalDate858='2037-12-01';R.succeed(l,h,()=>{});S.sync(l,h,'new sovereign');
assert.equal(v('archie').windsorBranch9122,'cadet');
assert.equal(v('archie').style,null);
assert.equal(v('a5').titles.length,0);
assert.equal(v('charlotte').style,'Vương gia Điện hạ');
console.log('PASS royal9122');
