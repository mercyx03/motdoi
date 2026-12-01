/* Tình cảm và gia đình 9.12.1: thai kỳ ngoài kế hoạch, trách nhiệm nuôi con, con riêng của người yêu. */
(function (G) {
  'use strict';
  var E = G.E, H = E.H, U = G.U, R = E.RELATIONS108;
  function adult(l) { return l && l.alive && ['vn', 'world'].includes(l.mode) && l.age >= 18 && E.FAMILY53.free(l); }
  function clamp(v) { return U.clamp(v, 0, 100); }
  function identity(l, p) { return p && R.person(l, p); }
  function records(l) { return l.flags.unplanned9121 || (l.flags.unplanned9121 = []); }
  function childOf(l, id) { return (l.kids || []).find(function (k) { return k.unplanned9121 === id; }); }
  function eligible(l) {
    var p = l.partner;
    return !!(adult(l) && p && p.alive !== false && p.age >= 18 && p.sex !== l.sex &&
      ['dating', 'married', 'cohabit'].includes(p.status) && !l.flags.pregnancy108 &&
      !l.flags.surrogate839 && l.flags.tryBabyAt108 !== l.age && R.chance(l, p) > 0 &&
      !(l.flags.pregnancies108 || []).some(function (q) { return q.parent && q.parent.relation108 === identity(l, p); }));
  }
  function same(l, d) { return eligible(l) && (!d || (d.at == null || d.at === l.age) &&
    (!d.who || d.who === identity(l, l.partner)) && (!d.pid || d.pid === l.partner.name)); }
  function pregnancy(l, choice, log) {
    var p = l.partner, id = 'u' + (l.flags.unplannedSerial9121 = (l.flags.unplannedSerial9121 || 0) + 1);
    var q = { id: id, at: l.age, due: l.age + 1, parent: identity(l, p), name: p.name,
      married: p.status === 'married', choice: choice, stage: 'pregnancy' };
    records(l).push(q);
    l.flags.pregnancy108 = { due: q.due, parent: JSON.parse(JSON.stringify(p)), source: q.married ? 'partner' : 'outside', unplanned9121: id };
    delete l.flags.trying874;
    log('Thai kỳ được theo dõi. Hai người còn thời gian bàn trách nhiệm và chuẩn bị trước khi em bé chào đời năm sau.', 'big');
    return q;
  }
  function terminate(l, log) {
    var history = l.flags.pregnancyChoices9121 || (l.flags.pregnancyChoices9121 = []);
    history.push({ at: l.age, partner: identity(l, l.partner), choice: 'terminated' });
    H.fx(l, { hap: -3 });
    log('Sau khi được tư vấn tại cơ sở y tế, người mang thai quyết định không tiếp tục thai kỳ. Hai người có thể cần thời gian để nói về cảm xúc và mối quan hệ.', 'neutral');
  }
  // Giữ ID và các khóa lựa chọn cũ để quyết định còn chờ trong bản lưu vẫn mở được.
  E.SC('co_bau_som', {
    title: 'Có con ngoài dự kiến',
    prep: function (l) { return { at: l.age, who: identity(l, l.partner), name: l.partner.name, me: l.sex === 'F' }; },
    valid: same,
    text: function (l, d) { return d.me ? 'Bạn biết mình có thai ngoài dự kiến với ' + d.name + (l.partner.status === 'married' ? ', dù hai người đã kết hôn.' : ', khi hai người chưa kết hôn.') + ' Quyết định về cơ thể và thai kỳ thuộc về bạn.' : d.name + ' báo đang mang thai ngoài dự kiến' + (l.partner.status === 'married' ? ' khi hai người đã kết hôn.' : ' khi hai người đang hẹn hò.') + ' Bạn có thể bàn trách nhiệm, nhưng không quyết định thay người mang thai.'; },
    opts: [
      { k: 'keep_tell', l: 'Giữ thai và nói rõ với người ấy', req: function (l, d) { return d.me; }, run: function (l, r, log, d) { if (!same(l, d)) return; pregnancy(l, 'tell', log); l.partner.affection108 = clamp((l.partner.affection108 || 60) + 2); log('Bạn chia sẻ kế hoạch chăm con với ' + l.partner.name + '. Hai người bắt đầu tính chuyện tài chính và nơi ở.', 'good'); } },
      { k: 'keep_private', l: 'Giữ thai, tạm thời chưa nói', req: function (l, d) { return d.me; }, run: function (l, r, log, d) { if (!same(l, d)) return; pregnancy(l, 'private', log); log('Bạn tạm giữ tin này cho riêng mình. Chuyện nói với người ấy và cách nuôi con sẽ còn phải đối diện sau này.', 'neutral'); } },
      { k: 'terminate', l: 'Tìm tư vấn y tế và quyết định không giữ thai', req: function (l, d) { return d.me; }, run: function (l, r, log, d) { if (same(l, d)) terminate(l, log); } },
      { k: 'support', l: 'Nhận trách nhiệm, cùng chuẩn bị nuôi con', req: function (l, d) { return !d.me; }, run: function (l, r, log, d) { if (!same(l, d)) return; pregnancy(l, 'support', log); l.partner.affection108 = clamp((l.partner.affection108 || 60) + 4); log('Bạn nói sẽ cùng chăm con dù hai người đã cưới hay chưa.', 'good'); } },
      { k: 'refuse', l: 'Từ chối chu cấp, vẫn tiếp tục mối quan hệ', req: function (l, d) { return !d.me; }, run: function (l, r, log, d) { if (!same(l, d)) return; pregnancy(l, 'refuse', log); l.partner.affection108 = clamp((l.partner.affection108 || 60) - 18); H.fx(l, { hap: -5 }); log(l.partner.name + ' thất vọng vì bạn từ chối trách nhiệm. Hai người chưa chia tay, nhưng việc chăm con và khoản cấp dưỡng có thể thành tranh chấp sau này.', 'bad'); } },
      { k: 'suggest', l: 'Đề nghị không tiếp tục thai kỳ, lắng nghe quyết định của người ấy', req: function (l, d) { return !d.me; }, run: function (l, r, log, d) { if (!same(l, d)) return; var agree = r() < U.clamp(.25 + ((l.partner.affection108 || 60) - 50) / 300, .15, .45); l.partner.affection108 = clamp((l.partner.affection108 || 60) - 7); if (agree) terminate(l, log); else { pregnancy(l, 'support', log); log(l.partner.name + ' muốn giữ thai. Bạn tôn trọng quyết định đó và còn phải bàn cách cùng chăm con.', 'neutral'); } } },
      { k: 'cuoi', l: 'Cùng nuôi con và thu xếp điều kiện đăng ký', req: function (l) { return H.resCode(l) === 'TH' && E.thaiRegister983 && !E.thaiRegister983(l); }, run: function (l, r, log, d) { if (!same(l, d)) return; l.flags.marryWhenLegal = l.partner.name; pregnancy(l, d.me ? 'tell' : 'support', log); log('Hai người cùng chuẩn bị chăm con; việc đăng ký kết hôn chờ đủ điều kiện theo luật nơi cư trú.', 'neutral'); } }
    ]
  });
  var cb = E.DEC.co_bau_som, cbApply = cb.apply;
  cb.apply = function (l, d, k, r, log) {
    if (k === 'cuoi' && H.resCode(l) === 'TH' && E.thaiRegister983 && !E.thaiRegister983(l)) return cbApply.call(this, l, d, k, r, log);
    if (k === 'cuoi' || k === 'cung_nuoi') { log('Hai người có thể bàn chuyện cưới riêng; thai kỳ không tự làm thay đổi tình trạng hôn nhân.', 'neutral'); k = l.sex === 'F' ? 'keep_tell' : 'support'; }
    else if (k === 'don_than') k = l.sex === 'F' ? 'keep_private' : 'refuse';
    else if (k === 'chua_giu') k = l.sex === 'F' ? 'terminate' : 'suggest';
    if (d && d.data && d.data.at == null) d.data.at = l.age;
    if (d && d.data && !d.data.who && l.partner) d.data.who = identity(l, l.partner);
    return cbApply.call(this, l, d, k, r, log);
  };
  E.TRIG.filter(function (t) { return t.id === 'co_bau_som'; }).forEach(function (t) {
    t.when = function (l) { return eligible(l); };
    t.p = function (l) { return Math.min(.09, .075 * R.chance(l, l.partner)); };
    t.cd = 1; t.rep = true;
  });

  // Người kia có con từ mối quan hệ trước: chỉ gắn cho ứng viên trưởng thành, không trộn vào con ruột của nhân vật.
  var loveMake = E.DEC.love.make, loveApply = E.DEC.love.apply;
  E.DEC.love.make = function (l, r, arg) {
    var d = loveMake.apply(this, arguments), p = d && d.data && d.data.p;
    if (p && l.age >= 18 && p.age >= 26 && !p.child9121 && r() < (p.age >= 40 ? .2 : .12)) {
      var age = U.randint(r, 2, Math.min(20, p.age - 18));
      p.child9121 = { name: H.stranger(l, r, r() < .5 ? 'M' : 'F'), bornYear: l.birthYear + l.age - age,
        close: 20, choice: 'unasked', living: r() < .75 ? 'withPartner' : 'withOther' };
      d.text += ' ' + p.name + ' có một người con ' + age + ' tuổi từ mối quan hệ trước.';
    }
    return d;
  };
  E.DEC.love.apply = function (l, d, k, r, log) {
    var before = l.partner, out = loveApply.apply(this, arguments), p = d && d.data && d.data.p;
    if (k === 'yes' && !before && l.partner && p && p.child9121) {
      l.partner.child9121 = JSON.parse(JSON.stringify(p.child9121));
      l.partner.child9121.choice = 'pending';
      identity(l, l.partner);
      var q = E.DEC.stepchild9121.make(l, r, { who: l.partner.relation108, at: l.age });
      q.manual = true; l.pending.push(q);
      log(l.partner.name + ' muốn cùng bạn nói rõ chuyện chăm sóc con riêng trước khi tiến xa hơn.', 'neutral');
    }
    return out;
  };
  E.SC('stepchild9121', {
    title: 'Người yêu có con riêng',
    valid: function (l, d) { var p = l.partner; return !!(adult(l) && p && p.alive !== false && p.child9121 && p.child9121.choice === 'pending' && (!d || d.who === identity(l, p))); },
    text: function (l) { var p = l.partner, c = p.child9121; return p.name + ' có con riêng tên ' + c.name + ', hiện ' + Math.max(0, l.birthYear + l.age - c.bornYear) + ' tuổi, ' + (c.living === 'withPartner' ? 'sống cùng người ấy' : 'sống với người còn lại') + '. Bạn có sẵn sàng bước vào mối quan hệ này và tôn trọng vai trò của đứa trẻ không?'; },
    opts: [
      { k: 'accept', l: 'Chấp nhận và tìm hiểu con riêng từ từ', run: function (l, r, log, d) { if (!E.DEC.stepchild9121.valid(l, d)) return; var p = l.partner; p.child9121.choice = 'accepted'; p.child9121.acceptedAt = l.age; p.affection108 = clamp((p.affection108 || 60) + 5); log('Bạn nói rõ sẽ tôn trọng ' + p.child9121.name + ' và dành thời gian xây dựng sự tin cậy, không ép con gọi mình là bố hoặc mẹ.', 'good'); } },
      { k: 'time', l: 'Xin thêm thời gian tìm hiểu', run: function (l, r, log, d) { if (!E.DEC.stepchild9121.valid(l, d)) return; l.partner.child9121.choice = 'considering'; l.partner.child9121.askedAt = l.age; log('Người ấy đồng ý cho bạn thêm thời gian. Quyết định này vẫn cần được bàn lại trước khi hai người tiến xa.', 'neutral'); } },
      { k: 'decline', l: 'Chưa thể chấp nhận, dừng hẹn hò', run: function (l, r, log, d) { if (!E.DEC.stepchild9121.valid(l, d)) return; l.partner.child9121.choice = 'declined'; var name = l.partner.name; l.partner = null; l.exes = (l.exes || 0) + 1; H.fx(l, { hap: -3 }); log('Bạn nói thật với ' + name + ' rằng mình chưa sẵn sàng. Hai người dừng hẹn hò trong tôn trọng.', 'neutral'); } }
    ]
  });
  E.ACT.push({ id: 'stepchild9121', g: 'Tình cảm & gia đình', l: 'Bàn chuyện con riêng của người yêu', min: 18, sc: 'stepchild9121',
    avail: function (l) { return adult(l) && l.partner && l.partner.child9121 && l.partner.child9121.choice === 'considering' ? true : 'Chưa có chuyện con riêng cần bàn'; } });
  var stepMake = E.DEC.stepchild9121.make;
  E.DEC.stepchild9121.make = function (l, r, arg) {
    if (l.partner && l.partner.child9121 && l.partner.child9121.choice === 'considering') l.partner.child9121.choice = 'pending';
    return stepMake.call(this, l, r, arg || { who: identity(l, l.partner), at: l.age });
  };

  E.SC('childDisclosure9121', {
    title: 'Nói với người ấy về con',
    valid: function (l, d) { var q = records(l).find(function (x) { return x.id === (d && d.id); }); return !!(adult(l) && q && q.choice === 'private' && !q.disclosed && childOf(l, q.id) && l.partner && identity(l, l.partner) === q.parent); },
    text: function (l, d) { var k = childOf(l, d.id); return l.partner.name + ' vẫn chưa biết rõ về ' + k.name + '. Bạn có thể chủ động nói chuyện, hoặc tiếp tục giữ riêng và chấp nhận nguy cơ người ấy biết từ người khác.'; },
    opts: [
      { k: 'tell', l: 'Chủ động nói rõ và cùng bàn chuyện chăm con', run: function (l, r, log, d) { if (!E.DEC.childDisclosure9121.valid(l, d)) return; var q = records(l).find(function (x) { return x.id === d.id; }), k = childOf(l, d.id); q.disclosed = l.age; k.family108Known = true; if (k.branch908) k.branch908.public = true; l.partner.affection108 = clamp((l.partner.affection108 || 60) + (l.age - k.born <= 1 ? 2 : -6)); log('Bạn nói thật với ' + l.partner.name + '. Hai người bắt đầu bàn cách chăm ' + k.name + '; niềm tin cần được xây lại theo thời gian.', 'neutral'); } },
      { k: 'private', l: 'Chưa nói trong năm nay', run: function (l, r, log, d) { if (!E.DEC.childDisclosure9121.valid(l, d)) return; var q = records(l).find(function (x) { return x.id === d.id; }); if (r() < .2) { q.disclosed = l.age; var k = childOf(l, d.id); k.family108Known = true; if (k.branch908) k.branch908.public = true; l.partner.affection108 = clamp((l.partner.affection108 || 60) - 12); log(l.partner.name + ' biết chuyện từ người khác và buồn vì bạn đã giữ kín. Hai người vẫn cần nói chuyện về ' + k.name + '.', 'bad'); } else log('Bạn tiếp tục giữ kín trong năm nay. Việc nuôi con vẫn cần được thu xếp ổn định.', 'neutral'); } }
    ]
  });

  E.SC('childSupportCase9121', {
    title: 'Tranh chấp cấp dưỡng cho con',
    valid: function (l, d) { var k = d && childOf(l, d.id); return !!(adult(l) && k && k.support9121 && k.support9121.caseAt === d.at && !k.support9121.casePath); },
    text: function (l, d) { var k = childOf(l, d.id), s = k.support9121; return 'Người trực tiếp chăm ' + k.name + ' yêu cầu giải quyết khoản cấp dưỡng còn thiếu khoảng ' + H.money(l, s.arrears) + '. Việc từ chối trách nhiệm trước đây không làm hai người tự chia tay; giờ hồ sơ có thể được đưa ra tòa.'; },
    opts: [
      { k: 'settle', l: 'Thỏa thuận cấp dưỡng và trả dần khoản còn thiếu', run: function (l, r, log, d) { if (!E.DEC.childSupportCase9121.valid(l, d)) return; var s = childOf(l, d.id).support9121; s.casePath = 'settle'; s.refused = false; log('Hai bên lập kế hoạch cấp dưỡng và trả dần khoản còn thiếu. Khoản nợ không biến mất ngay.', 'neutral'); } },
      { k: 'attend', l: 'Tham dự buổi làm việc, trình bày khả năng tài chính', run: function (l, r, log, d) { if (!E.DEC.childSupportCase9121.valid(l, d)) return; var s = childOf(l, d.id).support9121; s.casePath = 'attend'; s.caseDue = l.age + 1; log('Bạn cung cấp thông tin tài chính. Việc giải quyết sẽ tiếp tục vào năm sau.', 'neutral'); } },
      { k: 'ignore', l: 'Phớt lờ yêu cầu', run: function (l, r, log, d) { if (!E.DEC.childSupportCase9121.valid(l, d)) return; var s = childOf(l, d.id).support9121; s.casePath = 'ignore'; s.caseDue = l.age + 1; log('Bạn không phản hồi. Hồ sơ vẫn tiếp tục; khoản còn thiếu sẽ tăng.', 'bad'); } }
    ]
  });
  E.HOOKS.year.push(function (l, r, log) {
    if (!l.alive || !['vn', 'world'].includes(l.mode)) return;
    var now = l.birthYear + l.age;
    var p = l.partner, c = p && p.child9121;
    if (c && c.choice === 'considering' && c.askedAt < l.age && c.remindedAt !== l.age) {
      c.remindedAt = l.age;
      var follow = E.DEC.stepchild9121.make(l, r, { who: identity(l, p), at: l.age });
      follow.manual = true; l.pending.push(follow);
      log(p.name + ' muốn biết bạn đã sẵn sàng gặp và tôn trọng ' + c.name + ' chưa.', 'neutral');
    }
    if (c && c.choice === 'accepted' && c.yearAt !== l.age) {
      c.yearAt = l.age;
      if (now - c.bornYear < 18 && r() < .55) {
        c.close = clamp((c.close || 20) + 3 + Math.floor(r() * 5));
        if (c.close >= 45 && !c.warmNoted) { c.warmNoted = true; log(c.name + ' dần tin bạn hơn qua những lần cùng đi chơi và trò chuyện.', 'good'); }
      }
    }
    records(l).forEach(function (q) {
      if (q.stage === 'pregnancy' && q.due <= l.age) {
        var kid = (l.kids || []).find(function (k) { return k.born === l.age && k.coParent108 && k.coParent108.id === q.parent && !k.unplanned9121; });
        if (!kid) return;
        kid.unplanned9121 = q.id; q.stage = 'born';
        if (!q.married) { kid.oow = true; kid.birthContext108 = 'outside'; }
        if (q.choice === 'private') { kid.family108Known = false; if (kid.branch908) kid.branch908.public = false; log('Bạn vẫn chưa nói với ' + q.name + ' về ' + kid.name + '. Chuyện này có thể ảnh hưởng đến niềm tin giữa hai người sau này.', 'neutral'); }
        if (q.choice === 'refuse') { kid.custody = 'other'; kid.support9121 = { refused: true, ordered: false, arrears: 0 }; log(kid.name + ' ở với người trực tiếp chăm sóc. Bạn chưa chu cấp; trách nhiệm nuôi con vẫn tồn tại.', 'bad'); }
      }
      var k = childOf(l, q.id), s = k && k.support9121;
      if (k && q.choice === 'private' && !q.disclosed && l.age > k.born && l.partner && identity(l, l.partner) === q.parent && q.disclosureAt !== l.age && r() < Math.min(.55, .22 + (l.age - k.born) * .025)) {
        q.disclosureAt = l.age;
        var disclose = E.DEC.childDisclosure9121.make(l, r, { id: q.id, at: l.age });
        disclose.manual = true; l.pending.push(disclose);
      }
      if (!s || k.alive === false || l.age - k.born < 1 || s.yearAt === l.age || l.age - k.born >= 18 && s.arrears <= 0) return;
      s.yearAt = l.age;
      if (s.refused && !s.ordered && l.age - k.born < 18) s.arrears += Math.max(0, l.base * .12);
      if (s.caseDue != null && l.age >= s.caseDue && !s.ordered) {
        s.ordered = true; s.orderedAt = l.age;
        log('Sau quá trình giải quyết, tòa xác định khoản cấp dưỡng và phần còn thiếu cho ' + k.name + '. Bạn cần thực hiện nghĩa vụ trong các năm sau.', 'bad');
      }
      if (s.arrears > 0 && (!s.refused || s.ordered)) {
        var pay = Math.min(Math.max(0, l.money - l.base * .1), s.arrears, l.base * (s.ordered ? .25 : .18));
        if (pay > 0) { H.cash(l, -pay, 'Trả khoản cấp dưỡng còn thiếu cho ' + k.name); s.arrears -= pay; }
      }
      if (s.refused && !s.ordered && s.caseAt == null && l.age - k.born < 18) {
        var years = l.age - k.born, risk = U.clamp(.12 + years * .035 + Math.min(0.1, s.arrears / Math.max(1, l.base) * .02), .12, .42);
        if (r() < risk) { s.caseAt = l.age; var d = E.DEC.childSupportCase9121.make(l, r, { id: q.id, at: l.age }); d.manual = true; l.pending.push(d); log('Người chăm sóc ' + k.name + ' yêu cầu giải quyết cấp dưỡng. Hai bên cần trao đổi hoặc tham gia quá trình tại tòa.', 'neutral'); }
      }
    });
  });
  E.FAMILY9121 = { eligible: eligible, records: records };
})(globalThis.G);
