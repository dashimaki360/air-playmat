import { Card } from './Card';
import { CardStack } from './CardStack';
import { DroppableArea } from './DroppableArea';
import { StackedArea } from './StackedArea';
import { Search, Shuffle } from 'lucide-react';
import type { Card as CardType, AreaId, CardInfo } from '../types/game';
import type { GameLogAction } from '../hooks/useGameLog';

type PlayerAreaProps = {
    playerId?: string;
    dndPlayerId?: string;
    getCardsByLocation: (loc: string) => CardType[];
    getAttachedCards: (cardId: string) => CardType[];
    updateCardStatus: (id: string, updater: (c: CardType) => CardType) => void;
    detachCard: (cardId: string, targetLoc: string) => void;
    trashWithAttachments: (cardId: string) => void;
    drawCard: (playerId: string) => void;
    shuffleDeck: (playerId: string) => void;
    returnAllHandToDeck: (playerId: string, bottom: boolean, shuffleAfter: boolean) => void;
    addLog: (player: string | null, action: GameLogAction, message: string) => void;
    setShowDeckModal: (show: boolean) => void;
    setShowTrashModal: (show: boolean) => void;
    cardLookup?: Map<string, CardInfo>;
};

export function PlayerArea({
    playerId: pid = 'p1',
    dndPlayerId: dndPid = 'player-1',
    getCardsByLocation,
    getAttachedCards,
    updateCardStatus,
    detachCard,
    trashWithAttachments,
    drawCard,
    shuffleDeck,
    returnAllHandToDeck,
    addLog,
    setShowDeckModal,
    setShowTrashModal,
    cardLookup,
}: PlayerAreaProps) {
    const renderCard = (card: CardType, area: AreaId, index?: number) => (
        <Card
            key={card.id}
            card={card}
            area={area}
            playerId={dndPid}
            index={index}
            onUpdateStatus={(id, updater) => updateCardStatus(id, updater)}
            cardLookup={cardLookup}
        />
    );

    const renderCardStack = (card: CardType, area: AreaId, index?: number) => {
        const attached = getAttachedCards(card.id);
        return (
            <CardStack
                key={card.id}
                baseCard={card}
                attachedCards={attached}
                area={area}
                playerId={dndPid}
                index={index}
                onUpdateStatus={(id, updater) => updateCardStatus(id, updater)}
                cardLookup={cardLookup}
                onDetachCard={(cardId, targetLoc) => detachCard(cardId, targetLoc)}
                onTrashWithAttachments={(cardId) => trashWithAttachments(cardId)}
            />
        );
    };

    return (
        <div className="flex flex-col gap-2 border-t-2 border-slate-700/50 pt-2 mt-1">
            {/* Row 1: Active + Stadium */}
            <div className="grid grid-cols-2 gap-2 min-w-0">
                <DroppableArea id="active" title="Active" playerId={dndPid} className="min-h-[120px] items-center justify-center bg-blue-900/20 border-blue-800">
                    {getCardsByLocation(`${pid}-active`).length > 0 ? renderCardStack(getCardsByLocation(`${pid}-active`)[0], 'active') : null}
                </DroppableArea>

                <DroppableArea id="stadium" title="Stadium" playerId={dndPid} className="min-h-[120px] items-center justify-center border-slate-600 bg-slate-700/30">
                    {getCardsByLocation('stadium').length > 0 ? renderCard(getCardsByLocation('stadium')[0], 'stadium') : null}
                </DroppableArea>
            </div>

            {/* Row 2: Bench (horizontal scroll) */}
            <DroppableArea id="bench" title="Bench" playerId={dndPid} className="min-h-[120px]" innerClassName="flex gap-2 overflow-x-auto pb-1 flex-1 items-start relative z-10 min-w-0">
                {getCardsByLocation(`${pid}-bench`).map((c, i) => (
                    <div key={c.id} className="flex-shrink-0">
                        {renderCardStack(c, 'bench', i)}
                    </div>
                ))}
            </DroppableArea>

            {/* Row 3: Prize, Deck, Trash (compact bar) */}
            <div className="grid grid-cols-3 gap-2 min-w-0">
                <DroppableArea id="prize" title="Prize" playerId={dndPid} className="min-h-[100px] bg-indigo-900/30 items-center justify-center">
                    <StackedArea cards={getCardsByLocation(`${pid}-prize`)} area="prize" playerId={dndPid} onUpdateStatus={updateCardStatus} cardLookup={cardLookup} />
                </DroppableArea>

                <DroppableArea id="deck" title="Deck" playerId={dndPid} className="min-h-[100px] bg-slate-800/80 items-center justify-center relative">
                    <StackedArea cards={getCardsByLocation(`${pid}-deck`)} area="deck" playerId={dndPid} onUpdateStatus={updateCardStatus} cardLookup={cardLookup} />
                    <div className="flex gap-1 mt-2 z-30">
                        <button
                            onClick={(e) => { e.stopPropagation(); drawCard(pid); addLog(pid, 'draw', 'カードを1枚引いた'); }}
                            className="bg-blue-600 hover:bg-blue-500 text-white text-xs px-3 py-2 rounded shadow-md border border-blue-400 transition-colors font-bold"
                            title="1枚ドロー"
                        >
                            ドロー
                        </button>
                        <button
                            onClick={(e) => { e.stopPropagation(); setShowDeckModal(true); }}
                            className="bg-slate-700 hover:bg-slate-600 text-slate-200 p-2 rounded shadow-md border border-slate-500 flex items-center justify-center transition-colors"
                            title="山札を見る"
                        >
                            <Search size={16} />
                        </button>
                        <button
                            onClick={(e) => { e.stopPropagation(); shuffleDeck(pid); addLog(pid, 'shuffle', 'デッキをシャッフルした'); }}
                            className="bg-slate-700 hover:bg-slate-600 text-slate-200 p-2 rounded shadow-md border border-slate-500 flex items-center justify-center transition-colors"
                            title="シャッフル"
                        >
                            <Shuffle size={16} />
                        </button>
                    </div>
                </DroppableArea>

                <DroppableArea id="trash" title="Trash" playerId={dndPid} className="min-h-[100px] bg-slate-800/80 items-center justify-center">
                    <StackedArea cards={getCardsByLocation(`${pid}-trash`)} area="trash" playerId={dndPid} onUpdateStatus={updateCardStatus} cardLookup={cardLookup} />
                    {getCardsByLocation(`${pid}-trash`).length > 0 && (
                        <div className="flex gap-1 mt-2 z-30">
                            <button
                                onClick={(e) => { e.stopPropagation(); setShowTrashModal(true); }}
                                className="bg-slate-700 hover:bg-slate-600 text-slate-200 p-2 rounded shadow-md border border-slate-500 flex items-center justify-center transition-colors"
                                title="トラッシュを確認"
                            >
                                <Search size={16} />
                            </button>
                        </div>
                    )}
                </DroppableArea>
            </div>

            {/* Row 4: Hand (horizontal scroll) */}
            <DroppableArea id="hand" title="Hand" playerId={dndPid} className="min-h-[120px] border-indigo-500/50 bg-indigo-900/10 shadow-inner" innerClassName="flex flex-col gap-2 flex-1 relative z-10 min-w-0">
                {getCardsByLocation(`${pid}-hand`).length > 0 && (
                    <div className="flex justify-end gap-1">
                        <button
                            onClick={(e) => { e.stopPropagation(); returnAllHandToDeck(pid, true, false); addLog(pid, 'return', '手札を全て山札の下に戻した'); }}
                            className="bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs px-3 py-2 rounded shadow-md border border-slate-500 transition-colors"
                            title="手札を全て山札の下に戻す"
                        >
                            全て山札の下へ
                        </button>
                        <button
                            onClick={(e) => { e.stopPropagation(); returnAllHandToDeck(pid, false, true); addLog(pid, 'return', '手札を全て山札に戻してシャッフルした'); }}
                            className="bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs px-3 py-2 rounded shadow-md border border-slate-500 transition-colors"
                            title="手札を全て山札に戻してシャッフル"
                        >
                            全て戻してシャッフル
                        </button>
                    </div>
                )}
                <div className="flex gap-2 overflow-x-auto pb-1 items-start">
                    {getCardsByLocation(`${pid}-hand`).map((c, i) => (
                        <div key={c.id} className="flex-shrink-0">
                            {renderCard(c, 'hand', i)}
                        </div>
                    ))}
                </div>
            </DroppableArea>
        </div>
    );
}
