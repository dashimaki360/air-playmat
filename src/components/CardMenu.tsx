import React, { useState } from 'react';
import { Plus, Minus, Skull, Flame, Moon, Zap, HelpCircle, Layers, Trash2 } from 'lucide-react';
import type { CardStatusCondition, AreaId, Card as CardType, CardInfo } from '../types/game';
import { resolveCardImageUrl } from '../constants';

interface CardMenuProps {
    area: AreaId;
    playerId: string;
    onAddDamage: (amount: number) => void;
    onToggleStatus: (status: CardStatusCondition) => void;
    currentStatus: CardStatusCondition[];
    /** このポケモンに付属しているカード一覧 */
    attachedCards?: CardType[];
    /** cId → CardInfo のルックアップ Map */
    cardLookup?: Map<string, CardInfo>;
    /** カードをはがす（カードID, 移動先） */
    onDetachCard?: (cardId: string, targetLoc: string) => void;
    /** きぜつ（ポケモンと付属カード全てをトラッシュ） */
    onTrashWithAttachments?: () => void;
}

export function CardMenu({
    area,
    playerId,
    onAddDamage,
    onToggleStatus,
    currentStatus,
    attachedCards = [],
    cardLookup,
    onDetachCard,
    onTrashWithAttachments,
}: CardMenuProps) {
    const pPrefix = playerId === 'player-1' ? 'p1' : 'p2';
    const [showAttached, setShowAttached] = useState(false);
    // Prevent clicks from triggering drag
    const stopProp = (e: React.MouseEvent) => e.stopPropagation();

    return (
        <div
            className="w-full bg-slate-800 border-t border-slate-600 rounded-t-xl shadow-lg p-3 text-sm text-white flex flex-col gap-3 max-h-[60vh] overflow-y-auto"
            onClick={stopProp}
            onPointerDown={stopProp}
        >
            <div className="pb-1">
                <div className="text-xs text-slate-400 mb-1">ダメージ</div>
                <div className="flex gap-1 mb-1">
                    <button onClick={() => onAddDamage(10)} className="flex-1 p-2.5 bg-slate-700 hover:bg-slate-600 rounded-lg flex items-center justify-center gap-1 text-base">
                        <Plus size={16} /> 10
                    </button>
                    <button onClick={() => onAddDamage(-10)} className="flex-1 p-2.5 bg-slate-700 hover:bg-slate-600 rounded-lg flex items-center justify-center gap-1 text-base">
                        <Minus size={16} /> 10
                    </button>
                </div>
                <div className="flex gap-1">
                    <button onClick={() => onAddDamage(50)} className="flex-1 p-2.5 bg-slate-700 hover:bg-slate-600 rounded-lg flex items-center justify-center gap-1 text-base">
                        <Plus size={16} /> 50
                    </button>
                    <button onClick={() => onAddDamage(-50)} className="flex-1 p-2.5 bg-slate-700 hover:bg-slate-600 rounded-lg flex items-center justify-center gap-1 text-base">
                        <Minus size={16} /> 50
                    </button>
                </div>
            </div>

            {area !== 'bench' && (
                <div className="border-t border-slate-600 pt-2">
                    <div className="text-xs text-slate-400 mb-1">状態異常</div>
                    <div className="flex flex-wrap gap-1.5">
                        {[
                            { id: 'poison', icon: Skull, label: 'どく' },
                            { id: 'burn', icon: Flame, label: 'やけど' },
                            { id: 'asleep', icon: Moon, label: 'ねむり' },
                            { id: 'paralyzed', icon: Zap, label: 'マヒ' },
                            { id: 'confused', icon: HelpCircle, label: 'こんらん' },
                        ].map(({ id, icon: Icon, label }) => {
                            const isActive = currentStatus.includes(id as CardStatusCondition);
                            return (
                                <button
                                    key={id}
                                    onClick={() => onToggleStatus(id as CardStatusCondition)}
                                    title={label}
                                    className={`p-2.5 rounded-lg flex items-center gap-1 ${isActive ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
                                        }`}
                                >
                                    <Icon size={16} />
                                    <span className="text-xs">{label}</span>
                                </button>
                            );
                        })}
                    </div>
            </div>
            )}

            {/* スタック操作 (active/bench のみ) */}
            {(area === 'active' || area === 'bench') && (
                <div className="border-t border-slate-600 pt-2">
                    <div className="text-xs text-slate-400 mb-1">カード操作</div>

                    {/* つけたカードを見る */}
                    {attachedCards.length > 0 && (
                        <button
                            onClick={() => setShowAttached(!showAttached)}
                            className="w-full p-2.5 bg-blue-700 hover:bg-blue-600 rounded-lg flex items-center gap-2 mb-1"
                        >
                            <Layers size={16} />
                            つけたカード ({attachedCards.length})
                        </button>
                    )}

                    {/* つけたカード一覧 */}
                    {showAttached && attachedCards.length > 0 && (
                        <div className="bg-slate-900 rounded-lg p-2 mb-1 flex flex-col gap-1.5 max-h-[200px] overflow-y-auto">
                            {attachedCards.map((c) => {
                                const info = cardLookup?.get(c.cId);
                                const imgUrl = info?.imageUrl ? resolveCardImageUrl(info.imageUrl) : undefined;
                                return (
                                <div key={c.id} className="flex items-center justify-between gap-2 text-sm py-1">
                                    <div className="flex items-center gap-2 min-w-0 flex-1">
                                        {imgUrl ? (
                                            <img src={imgUrl} alt="" className="w-8 h-11 rounded object-cover flex-shrink-0" />
                                        ) : null}
                                        <span className="truncate">{info?.name || 'Card'}</span>
                                    </div>
                                    {onDetachCard && (
                                        <button
                                            onClick={() => onDetachCard(c.id, `${pPrefix}-hand`)}
                                            className="bg-orange-600 hover:bg-orange-500 text-white px-3 py-1.5 rounded-lg text-xs flex-shrink-0"
                                            title="手札に戻す"
                                        >
                                            はがす
                                        </button>
                                    )}
                                </div>
                                );
                            })}
                        </div>
                    )}

                    {/* きぜつ（全トラッシュ） */}
                    {onTrashWithAttachments && (
                        <button
                            onClick={onTrashWithAttachments}
                            className="w-full p-2.5 bg-red-700 hover:bg-red-600 rounded-lg flex items-center gap-2"
                        >
                            <Trash2 size={16} />
                            きぜつ
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
