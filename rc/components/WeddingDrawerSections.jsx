import React, { useState } from 'react';
import { EMPTY_DRAWER_SECTIONS, makeUid } from '../utils/drawerSections';

function AccordionSection({ title, badge, isOpen, onToggle, children }) {
  return (
    <section className="rounded-2xl border border-stone-200/90 bg-[#FAF8F5] overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between gap-2 px-4 py-3 text-left hover:bg-stone-100/70 transition"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-bold text-slate-800 truncate">{title}</span>
          {badge ? (
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-white border border-stone-200 text-stone-600 shrink-0">
              {badge}
            </span>
          ) : null}
        </div>
        <span className="text-xs text-stone-500 shrink-0">{isOpen ? '閉じる' : '開く'}</span>
      </button>
      {isOpen && (
        <div className="px-4 pb-4 pt-3 space-y-3 border-t border-stone-200/70">
          {children}
        </div>
      )}
    </section>
  );
}

export default function WeddingDrawerSections({
  sections,
  onChangeSections,
  renderCostumeContent
}) {
  const safe = sections || EMPTY_DRAWER_SECTIONS;

  const [open, setOpen] = useState({
    costume: false,
    schedule: false,
    delivery: false,
    billing: false,
    guests: false,
    arrangements: false,
    infoSharing: false
  });

  const toggle = (key) => setOpen((prev) => ({ ...prev, [key]: !prev[key] }));

  const patch = (updater) => {
    onChangeSections((prev) => {
      const base = prev || EMPTY_DRAWER_SECTIONS;
      return typeof updater === 'function' ? updater(base) : { ...base, ...updater };
    });
  };

  const addRehearsalDoc = () =>
    patch((prev) => ({
      ...prev,
      rehearsalDocs: [
        ...prev.rehearsalDocs,
        { id: makeUid('doc'), title: '', url: '', note: '' }
      ]
    }));

  const patchRehearsalDoc = (id, fields) =>
    patch((prev) => ({
      ...prev,
      rehearsalDocs: prev.rehearsalDocs.map((d) =>
        d.id === id ? { ...d, ...fields } : d
      )
    }));

  const removeRehearsalDoc = (id) =>
    patch((prev) => ({
      ...prev,
      rehearsalDocs: prev.rehearsalDocs.filter((d) => d.id !== id)
    }));

  const addStatementItem = () =>
    patch((prev) => ({
      ...prev,
      billing: {
        ...prev.billing,
        statementItems: [
          ...prev.billing.statementItems,
          { id: makeUid('stmt'), label: '', amount: '', note: '' }
        ]
      }
    }));

  const patchStatementItem = (id, fields) =>
    patch((prev) => ({
      ...prev,
      billing: {
        ...prev.billing,
        statementItems: prev.billing.statementItems.map((item) =>
          item.id === id ? { ...item, ...fields } : item
        )
      }
    }));

  const removeStatementItem = (id) =>
    patch((prev) => ({
      ...prev,
      billing: {
        ...prev.billing,
        statementItems: prev.billing.statementItems.filter((item) => item.id !== id)
      }
    }));

  const statementTotal = safe.billing.statementItems.reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0
  );

  const addGuestName = (sideKey) => {
    const field = sideKey === 'groom' ? 'groomNames' : 'brideNames';
    patch((prev) => ({
      ...prev,
      guests: {
        ...prev.guests,
        rental: {
          ...prev.guests.rental,
          [field]: [...prev.guests.rental[field], '']
        }
      }
    }));
  };

  const patchGuestName = (sideKey, idx, value) => {
    const field = sideKey === 'groom' ? 'groomNames' : 'brideNames';
    patch((prev) => ({
      ...prev,
      guests: {
        ...prev.guests,
        rental: {
          ...prev.guests.rental,
          [field]: prev.guests.rental[field].map((n, i) => (i === idx ? value : n))
        }
      }
    }));
  };

  const removeGuestName = (sideKey, idx) => {
    const field = sideKey === 'groom' ? 'groomNames' : 'brideNames';
    patch((prev) => ({
      ...prev,
      guests: {
        ...prev.guests,
        rental: {
          ...prev.guests.rental,
          [field]: prev.guests.rental[field].filter((_, i) => i !== idx)
        }
      }
    }));
  };

  const addVenueLog = () =>
    patch((prev) => ({
      ...prev,
      infoSharing: {
        ...prev.infoSharing,
        venueLogs: [
          ...prev.infoSharing.venueLogs,
          { id: makeUid('tel'), date: '', note: '' }
        ]
      }
    }));

  const patchVenueLog = (id, fields) =>
    patch((prev) => ({
      ...prev,
      infoSharing: {
        ...prev.infoSharing,
        venueLogs: prev.infoSharing.venueLogs.map((log) =>
          log.id === id ? { ...log, ...fields } : log
        )
      }
    }));

  const removeVenueLog = (id) =>
    patch((prev) => ({
      ...prev,
      infoSharing: {
        ...prev.infoSharing,
        venueLogs: prev.infoSharing.venueLogs.filter((log) => log.id !== id)
      }
    }));

  return (
    <div className="space-y-3">
      <AccordionSection
        title="衣裳"
        badge={safe.rehearsalDocs.length ? `書類 ${safe.rehearsalDocs.length}` : null}
        isOpen={open.costume}
        onToggle={() => toggle('costume')}
      >
        {renderCostumeContent ? renderCostumeContent() : null}

        <div className="p-3 rounded-xl bg-white border border-stone-200 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-800">リハーサル書類</span>
            <button
              type="button"
              onClick={addRehearsalDoc}
              className="px-2.5 py-1 rounded-lg border border-stone-300 bg-[#FAF8F5] hover:bg-stone-100 text-[11px] font-medium text-stone-700"
            >
              + 書類を追加
            </button>
          </div>

          {safe.rehearsalDocs.length === 0 ? (
            <p className="text-[11px] text-stone-400">書類リンクやメモを追加できます</p>
          ) : (
            <div className="space-y-2">
              {safe.rehearsalDocs.map((doc) => (
                <div key={doc.id} className="p-2.5 rounded-lg bg-[#FAF8F5] border border-stone-200 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={doc.title}
                      onChange={(e) => patchRehearsalDoc(doc.id, { title: e.target.value })}
                      placeholder="書類名（例：リハーサル指示書）"
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => removeRehearsalDoc(doc.id)}
                      className="text-[11px] text-rose-600 hover:underline shrink-0"
                    >
                      削除
                    </button>
                  </div>
                  <input
                    type="url"
                    value={doc.url}
                    onChange={(e) => patchRehearsalDoc(doc.id, { url: e.target.value })}
                    placeholder="共有リンクURL（任意）"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white text-xs"
                  />
                  <input
                    type="text"
                    value={doc.note}
                    onChange={(e) => patchRehearsalDoc(doc.id, { note: e.target.value })}
                    placeholder="メモ"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white text-xs"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </AccordionSection>

      <AccordionSection title="スケジュール" isOpen={open.schedule} onToggle={() => toggle('schedule')}>
        <textarea
          rows={4}
          value={safe.scheduleNote}
          onChange={(e) => patch({ scheduleNote: e.target.value })}
          placeholder="お客様対応・進行スケジュール"
          className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs"
        />
      </AccordionSection>

      <AccordionSection
        title="搬入・郵送"
        badge={safe.delivery.method || null}
        isOpen={open.delivery}
        onToggle={() => toggle('delivery')}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            type="text"
            value={safe.delivery.method}
            onChange={(e) =>
              patch((prev) => ({
                ...prev,
                delivery: { ...prev.delivery, method: e.target.value }
              }))
            }
            placeholder="搬入・郵送手配"
            className="px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs"
          />
          <input
            type="text"
            value={safe.delivery.destination}
            onChange={(e) =>
              patch((prev) => ({
                ...prev,
                delivery: { ...prev.delivery, destination: e.target.value }
              }))
            }
            placeholder="送り先・搬入先"
            className="px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs"
          />
          <label className="text-[11px] text-slate-600 space-y-1">
            <span>発送日</span>
            <input
              type="date"
              value={safe.delivery.shipDate}
              onChange={(e) =>
                patch((prev) => ({
                  ...prev,
                  delivery: { ...prev.delivery, shipDate: e.target.value }
                }))
              }
              className="w-full px-3 py-1.5 rounded-xl border border-stone-300 bg-white text-xs"
            />
          </label>
          <label className="text-[11px] text-slate-600 space-y-1">
            <span>到着・搬入予定日</span>
            <input
              type="date"
              value={safe.delivery.arriveDate}
              onChange={(e) =>
                patch((prev) => ({
                  ...prev,
                  delivery: { ...prev.delivery, arriveDate: e.target.value }
                }))
              }
              className="w-full px-3 py-1.5 rounded-xl border border-stone-300 bg-white text-xs"
            />
          </label>
        </div>
        <textarea
          rows={2}
          value={safe.delivery.note}
          onChange={(e) =>
            patch((prev) => ({
              ...prev,
              delivery: { ...prev.delivery, note: e.target.value }
            }))
          }
          placeholder="伝票番号・搬入メモ"
          className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs"
        />
      </AccordionSection>

      <AccordionSection
        title="請求関係"
        badge={safe.billing.paid ? '入金済' : '未入金'}
        isOpen={open.billing}
        onToggle={() => toggle('billing')}
      >
        <div className="flex flex-wrap items-center gap-4 p-2.5 rounded-xl bg-white border border-stone-200">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800">
            <input
              type="checkbox"
              checked={!!safe.billing.estimateDone}
              onChange={(e) =>
                patch((prev) => ({
                  ...prev,
                  billing: { ...prev.billing, estimateDone: e.target.checked }
                }))
              }
            />
            見積書
          </label>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800">
            <input
              type="checkbox"
              checked={!!safe.billing.paid}
              onChange={(e) =>
                patch((prev) => ({
                  ...prev,
                  billing: { ...prev.billing, paid: e.target.checked }
                }))
              }
            />
            入金（済）
          </label>
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 ml-auto">
            <span>期日</span>
            <input
              type="date"
              value={safe.billing.dueDate}
              onChange={(e) =>
                patch((prev) => ({
                  ...prev,
                  billing: { ...prev.billing, dueDate: e.target.value }
                }))
              }
              className="px-2 py-1 rounded-lg border border-stone-300 text-xs"
            />
          </label>
        </div>

        <div className="p-3 rounded-xl bg-white border border-stone-200 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-800">
              計算書（合計 ¥{statementTotal.toLocaleString()}）
            </span>
            <button
              type="button"
              onClick={addStatementItem}
              className="px-2.5 py-1 rounded-lg border border-stone-300 bg-[#FAF8F5] hover:bg-stone-100 text-[11px] font-medium text-stone-700"
            >
              + 明細を追加
            </button>
          </div>

          {safe.billing.statementItems.map((item) => (
            <div key={item.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
              <input
                type="text"
                value={item.label}
                onChange={(e) => patchStatementItem(item.id, { label: e.target.value })}
                placeholder="項目名"
                className="sm:col-span-5 px-2.5 py-1.5 rounded-lg border border-stone-300 text-xs"
              />
              <input
                type="number"
                value={item.amount}
                onChange={(e) => patchStatementItem(item.id, { amount: e.target.value })}
                placeholder="金額"
                className="sm:col-span-3 px-2.5 py-1.5 rounded-lg border border-stone-300 text-xs"
              />
              <input
                type="text"
                value={item.note}
                onChange={(e) => patchStatementItem(item.id, { note: e.target.value })}
                placeholder="メモ"
                className="sm:col-span-3 px-2.5 py-1.5 rounded-lg border border-stone-300 text-xs"
              />
              <button
                type="button"
                onClick={() => removeStatementItem(item.id)}
                className="sm:col-span-1 text-[11px] text-rose-600 hover:underline text-right"
              >
                削除
              </button>
            </div>
          ))}
        </div>

        <textarea
          rows={2}
          value={safe.billing.note}
          onChange={(e) =>
            patch((prev) => ({
              ...prev,
              billing: { ...prev.billing, note: e.target.value }
            }))
          }
          placeholder="請求メモ"
          className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs"
        />
      </AccordionSection>

      <AccordionSection title="参列者対応" isOpen={open.guests} onToggle={() => toggle('guests')}>
        <div className="p-3 rounded-xl bg-white border border-stone-200 space-y-3">
          <div className="text-xs font-bold text-slate-800">参列レンタル</div>
          {[
            ['groom', '新郎家', 'groomCount', 'groomNames'],
            ['bride', '新婦家', 'brideCount', 'brideNames']
          ].map(([sideKey, label, countKey, namesKey]) => (
            <div key={sideKey} className="space-y-2 p-2.5 rounded-lg bg-[#FAF8F5] border border-stone-200">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800">
                  <span>{label}</span>
                  <input
                    type="number"
                    min={0}
                    value={safe.guests.rental[countKey]}
                    onChange={(e) =>
                      patch((prev) => ({
                        ...prev,
                        guests: {
                          ...prev.guests,
                          rental: {
                            ...prev.guests.rental,
                            [countKey]: Number(e.target.value) || 0
                          }
                        }
                      }))
                    }
                    className="w-16 px-2 py-1 rounded-lg border border-stone-300 bg-white text-xs"
                  />
                  <span>人</span>
                </label>
                <button
                  type="button"
                  onClick={() => addGuestName(sideKey)}
                  className="px-2 py-1 rounded-lg border border-stone-300 bg-white text-[11px] text-stone-700"
                >
                  + 名前を追加
                </button>
              </div>
              {safe.guests.rental[namesKey].map((name, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => patchGuestName(sideKey, idx, e.target.value)}
                    placeholder={`${label} 参列者名`}
                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => removeGuestName(sideKey, idx)}
                    className="text-[11px] text-rose-600 hover:underline"
                  >
                    削除
                  </button>
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className="p-3 rounded-xl bg-white border border-stone-200 space-y-2">
          <div className="text-xs font-bold text-slate-800">参列ヘアメイク</div>
          <div className="grid grid-cols-2 gap-2.5">
            <label className="text-xs text-slate-700 flex items-center gap-2">
              <span>新郎家</span>
              <input
                type="number"
                min={0}
                value={safe.guests.hairMakeup.groomCount}
                onChange={(e) =>
                  patch((prev) => ({
                    ...prev,
                    guests: {
                      ...prev.guests,
                      hairMakeup: {
                        ...prev.guests.hairMakeup,
                        groomCount: Number(e.target.value) || 0
                      }
                    }
                  }))
                }
                className="w-16 px-2 py-1 rounded-lg border border-stone-300 text-xs"
              />
              <span>人</span>
            </label>
            <label className="text-xs text-slate-700 flex items-center gap-2">
              <span>新婦家</span>
              <input
                type="number"
                min={0}
                value={safe.guests.hairMakeup.brideCount}
                onChange={(e) =>
                  patch((prev) => ({
                    ...prev,
                    guests: {
                      ...prev.guests,
                      hairMakeup: {
                        ...prev.guests.hairMakeup,
                        brideCount: Number(e.target.value) || 0
                      }
                    }
                  }))
                }
                className="w-16 px-2 py-1 rounded-lg border border-stone-300 text-xs"
              />
              <span>人</span>
            </label>
          </div>
          <input
            type="text"
            value={safe.guests.hairMakeup.note}
            onChange={(e) =>
              patch((prev) => ({
                ...prev,
                guests: {
                  ...prev.guests,
                  hairMakeup: { ...prev.guests.hairMakeup, note: e.target.value }
                }
              }))
            }
            placeholder="参列ヘアメイクメモ"
            className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 text-xs"
          />
        </div>
      </AccordionSection>

      <AccordionSection title="手配" isOpen={open.arrangements} onToggle={() => toggle('arrangements')}>
        {[
          ['staff', 'すんすスタッフ'],
          ['mainHairMakeup', 'メインヘアメイク'],
          ['familyHairMakeup', '親族ヘアメイク'],
          ['other', 'その他']
        ].map(([key, label]) => (
          <label key={key} className="block space-y-1">
            <span className="text-[11px] font-semibold text-slate-700">{label}</span>
            <input
              type="text"
              value={safe.arrangements[key]}
              onChange={(e) =>
                patch((prev) => ({
                  ...prev,
                  arrangements: { ...prev.arrangements, [key]: e.target.value }
                }))
              }
              placeholder={`${label}の担当・メモ`}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs"
            />
          </label>
        ))}
      </AccordionSection>

      <AccordionSection
        title="情報共有"
        badge={`TEL ${safe.infoSharing.venueLogs.length}件`}
        isOpen={open.infoSharing}
        onToggle={() => toggle('infoSharing')}
      >
        {[
          ['toCouple', '新郎新婦へ送付'],
          ['toGuests', '参列者へ送付'],
          ['toHairMakeup', 'ヘアメイクスタッフへ送付']
        ].map(([key, label]) => {
          const row = safe.infoSharing[key];
          return (
            <div key={key} className="p-2.5 rounded-xl bg-white border border-stone-200 space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800">
                  <input
                    type="checkbox"
                    checked={!!row.done}
                    onChange={(e) =>
                      patch((prev) => ({
                        ...prev,
                        infoSharing: {
                          ...prev.infoSharing,
                          [key]: { ...prev.infoSharing[key], done: e.target.checked }
                        }
                      }))
                    }
                  />
                  {label}
                </label>
                <input
                  type="date"
                  value={row.date}
                  onChange={(e) =>
                    patch((prev) => ({
                      ...prev,
                      infoSharing: {
                        ...prev.infoSharing,
                        [key]: { ...prev.infoSharing[key], date: e.target.value }
                      }
                    }))
                  }
                  className="px-2 py-1 rounded-lg border border-stone-300 text-xs"
                />
              </div>
              <input
                type="text"
                value={row.note}
                onChange={(e) =>
                  patch((prev) => ({
                    ...prev,
                    infoSharing: {
                      ...prev.infoSharing,
                      [key]: { ...prev.infoSharing[key], note: e.target.value }
                    }
                  }))
                }
                placeholder="送付方法・メモ"
                className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 text-xs"
              />
            </div>
          );
        })}

        <div className="p-3 rounded-xl bg-white border border-stone-200 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-800">会場担当とTEL</span>
            <button
              type="button"
              onClick={addVenueLog}
              className="px-2.5 py-1 rounded-lg border border-stone-300 bg-[#FAF8F5] hover:bg-stone-100 text-[11px] font-medium text-stone-700"
            >
              + 履歴を追加
            </button>
          </div>
          {safe.infoSharing.venueLogs.map((log) => (
            <div key={log.id} className="flex items-center gap-2">
              <input
                type="date"
                value={log.date}
                onChange={(e) => patchVenueLog(log.id, { date: e.target.value })}
                className="px-2 py-1.5 rounded-lg border border-stone-300 text-xs shrink-0"
              />
              <input
                type="text"
                value={log.note}
                onChange={(e) => patchVenueLog(log.id, { note: e.target.value })}
                placeholder="担当者・連絡内容"
                className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-stone-300 text-xs"
              />
              <button
                type="button"
                onClick={() => removeVenueLog(log.id)}
                className="text-[11px] text-rose-600 hover:underline shrink-0"
              >
                削除
              </button>
            </div>
          ))}
        </div>
      </AccordionSection>
    </div>
  );
}
