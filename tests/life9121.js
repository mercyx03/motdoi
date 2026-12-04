'use strict';
const assert = require('assert');
const { gameContext } = require('./hardcore-isolation');
const G = gameContext(), E = G.E;
let checks = 0;
function ok(value, message) { assert(value, message); checks++; }
function life(sex, status, mode) {
  const l = E.createLife({ mode: mode || 'vn', country: mode === 'world' ? 'US' : 'VN', seed: 912101 });
  Object.assign(l, { age: 29, sex: sex, alive: true, indep: true, school: null, pending: [], sched: [], kids: [], partner: null, money: l.base * 20 });
  l.partner = { name: 'Minh', sex: sex === 'M' ? 'F' : 'M', age: 29, status: status || 'dating', since: l.age, alive: true, affection108: 65 };
  E.migrateExt(l); return l;
}
function choice(l, key, r) {
  const d = E.DEC.co_bau_som.make(l, r || (() => .2));
  E.DEC.co_bau_som.apply(l, d, key, r || (() => .2), () => {});
  return d;
}
const pregnancyYear = E.HOOKS.year.find(fn => fn.toString().includes('pregnancy=l.flags.pregnancy108'));
const followYear = E.HOOKS.year.find(fn => fn.toString().includes('records(l).forEach'));
const payYear = E.HOOKS.year.find(fn => fn.toString().includes('k.support9121 && k.support9121.refused'));
ok(pregnancyYear && followYear && payYear, 'annual hooks present');

for (const status of ['dating', 'married']) for (const mode of ['vn', 'world']) {
  const l = life('M', status, mode);
  ok(E.FAMILY9121.eligible(l), status + ' can have unexpected pregnancy in first year');
  const trigger = E.TRIG.find(t => t.id === 'co_bau_som');
  ok(trigger.when(l) && trigger.rep && trigger.cd === 1, 'event has no marriage wait or fixed birth spacing');
  choice(l, 'refuse');
  ok(!!l.flags.pregnancy108 && l.partner && l.partner.status === status && l.kids.length === 0, 'refusal leaves relationship and delays birth');
  l.age++;
  pregnancyYear(l, () => .5, () => {});
  followYear(l, () => .99, () => {});
  ok(l.kids.length === 1 && l.kids[0].custody === 'other' && l.kids[0].support9121.refused, 'child and refusal persist');
  const saved = E.migrate(JSON.parse(JSON.stringify(l)));
  ok(saved.kids[0].support9121.refused && saved.flags.unplanned9121[0].stage === 'born', 'save retains relationship outcome');
  const before = l.money;
  payYear(l, () => .5, () => {}, l.age);
  ok(l.money === before, 'refusal does not silently pay via old support hook');
  l.age++;
  followYear(l, () => 0, () => {});
  ok(l.kids[0].support9121.arrears > 0 && l.pending.some(d => d.id === 'childSupportCase9121'), 'unpaid support can lead to dispute');
  const caseDecision = l.pending.find(d => d.id === 'childSupportCase9121');
  E.DEC.childSupportCase9121.apply(l, caseDecision, 'attend', () => .5, () => {});
  ok(l.kids[0].support9121.caseDue === l.age + 1 && !l.kids[0].support9121.ordered, 'court process takes another year');
  l.age++;
  followYear(l, () => .99, () => {});
  ok(l.kids[0].support9121.ordered, 'order and arrears persist');
}

{
  const l = life('F', 'dating');
  choice(l, 'keep_private');
  ok(l.flags.unplanned9121[0].choice === 'private' && !!l.flags.pregnancy108, 'woman can keep pregnancy private');
  l.age++; pregnancyYear(l, () => .5, () => {}); followYear(l, () => .99, () => {});
  ok(l.kids.length === 1 && l.kids[0].family108Known === false, 'private decision remains after birth');
  l.age++; followYear(l, () => 0, () => {});
  const disclose = l.pending.find(d => d.id === 'childDisclosure9121');
  ok(!!disclose, 'private pregnancy receives a later follow-up');
  E.DEC.childDisclosure9121.apply(l, disclose, 'tell', () => .5, () => {});
  ok(l.kids[0].family108Known && l.flags.unplanned9121[0].disclosed === l.age, 'telling partner changes persistent child record');
  const t = life('F', 'married'); choice(t, 'terminate');
  ok(!t.flags.pregnancy108 && t.flags.pregnancyChoices9121.length === 1, 'woman can end pregnancy after consultation');
  const m = life('M', 'dating'); choice(m, 'suggest', () => 0);
  ok(!m.flags.pregnancy108 && m.flags.pregnancyChoices9121.length === 1, 'partner may agree to suggestion');
  const n = life('M', 'dating'); choice(n, 'suggest', () => .99);
  ok(!!n.flags.pregnancy108 && n.flags.unplanned9121[0].choice === 'support', 'partner may decline suggestion and pregnancy continues');
  const old = life('M', 'dating');
  old.pending = [{ id: 'co_bau_som', title: 'Tin bất ngờ', text: 'Bản lưu cũ', data: { pid: old.partner.name, me: false }, opts: [{ k: 'cung_nuoi', l: 'Cùng nuôi', h: '' }], manual: true }];
  E.resolve(old, 'cung_nuoi');
  ok(!!old.flags.pregnancy108 && old.flags.unplanned9121[0].choice === 'support', 'old pending pregnancy choice remains playable');
}

{
  const l = life('M', 'dating'); l.partner = null;
  const d = E.DEC.love.make(l, () => .5, { where: 'qua bạn bè' });
  d.data.p.child9121 = { name: 'Bé An', bornYear: l.birthYear + l.age - 6, close: 20, choice: 'unasked', living: 'withPartner' };
  E.DEC.love.apply(l, d, 'yes', () => .5, () => {});
  ok(l.partner && l.partner.child9121 && l.pending.some(x => x.id === 'stepchild9121'), 'partner child disclosure queued');
  const decision = l.pending.find(x => x.id === 'stepchild9121');
  E.DEC.stepchild9121.apply(l, decision, 'accept', () => .5, () => {});
  ok(l.partner.child9121.choice === 'accepted', 'stepchild accepted');
  const saved = E.migrate(JSON.parse(JSON.stringify(l)));
  ok(saved.partner.child9121.name === 'Bé An' && saved.partner.child9121.choice === 'accepted', 'stepchild survives save');
  const later = life('M', 'dating'); later.partner = null;
  const ld = E.DEC.love.make(later, () => .5, {}); ld.data.p.child9121 = d.data.p.child9121;
  E.DEC.love.apply(later, ld, 'yes', () => .5, () => {});
  E.DEC.stepchild9121.apply(later, later.pending.find(x => x.id === 'stepchild9121'), 'time', () => .5, () => {});
  later.age++; followYear(later, () => .5, () => {});
  ok(later.pending.filter(x => x.id === 'stepchild9121').length === 2, 'undecided stepchild choice follows up next year');
  const n = life('F', 'dating'); n.partner = null;
  const nd = E.DEC.love.make(n, () => .5, {}); nd.data.p.child9121 = d.data.p.child9121;
  E.DEC.love.apply(n, nd, 'yes', () => .5, () => {});
  E.DEC.stepchild9121.apply(n, n.pending.find(x => x.id === 'stepchild9121'), 'decline', () => .5, () => {});
  ok(!n.partner && n.exes === 1, 'declining ends dating respectfully');
}

{
  const R = E.ROMANCE912, l = life('M', 'dating'); l.partner = null;
  const p = { name: 'Một người', sex: 'F', age: l.age };
  const base = R.acceptance(l, p); l.exes = 5;
  ok(R.acceptance(l, p) < base, 'many past relationships lower chance');
  l.fame = 150000;
  ok(R.acceptance(l, p) === base, 'famous character exempt');
}
console.log('Family 9.12.1: ' + checks + ' checks passed.');
