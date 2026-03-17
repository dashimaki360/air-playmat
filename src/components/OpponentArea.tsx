import { CardStack } from './CardStack';
import type { Card as CardType, AreaId, CardInfo } from '../types/game';

type OpponentAreaProps = {
    playerId?: string;
    dndPlayerId?: string;
    opponentName: string;
    getCardsByLocation: (loc: string) => CardType[];
    getAttachedCards: (cardId: string) => CardType[];
    cardLookup?: Map<string, CardInfo>;
};

export function OpponentArea({
    playerId: pid = 'p2',
    dndPlayerId: dndPid = 'player-2',
    opponentName,
    getCardsByLocation,
    getAttachedCards,
    cardLookup,
}: OpponentAreaProps) {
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
                onUpdateStatus={() => {}}
                cardLookup={cardLookup}
            />
        );
    };

    const opponentActive = getCardsByLocation(`${pid}-active`)[0];

    return (
        <div className="flex flex-col gap-1 p-2 rounded-xl border border-red-900/50 bg-red-950/20">
            {/* Header: Name + Counts */}
            <div className="flex justify-between items-center">
                <span className="text-red-400 font-bold text-sm truncate">{opponentName}</span>
                <div className="flex gap-1 text-[11px] flex-shrink-0">
                    <span className="bg-red-900/40 px-1.5 py-0.5 rounded text-red-300">
                        手札 {getCardsByLocation(`${pid}-hand`).length}
                    </span>
                    <span className="bg-indigo-900/40 px-1.5 py-0.5 rounded text-indigo-300">
                        サイド {getCardsByLocation(`${pid}-prize`).length}
                    </span>
                    <span className="bg-red-900/40 px-1.5 py-0.5 rounded text-white font-bold">
                        山札 {getCardsByLocation(`${pid}-deck`).length}
                    </span>
                    <span className="bg-slate-700/50 px-1.5 py-0.5 rounded text-slate-400">
                        トラ {getCardsByLocation(`${pid}-trash`).length}
                    </span>
                </div>
            </div>

            {/* Active + Bench (scrollable row) */}
            <div className="flex gap-2 overflow-x-auto pb-1 items-end">
                {opponentActive && (
                    <div className="flex-shrink-0 border-r border-red-800/50 pr-2">
                        {renderCardStack(opponentActive, 'active')}
                    </div>
                )}
                {getCardsByLocation(`${pid}-bench`).map((c, i) => (
                    <div key={c.id} className="flex-shrink-0 opacity-80">
                        {renderCardStack(c, 'bench', i)}
                    </div>
                ))}
            </div>
        </div>
    );
}
