export interface Ticket {
    _id?: string;
    ticket_id: string;
    category: string;
    priority: string;
    status: string;
    subject: string;
    description: string;
    admin_response?: string;
    ai_drafted_response?: string;
}

interface TicketCardProps {
    ticket: Ticket;
    isSelected?: boolean;
    onClick?: () => void;
}

export default function TicketCard({ ticket, isSelected, onClick }: TicketCardProps) {
    return (
        <div
            onClick={onClick}
            className={`p-4 rounded-lg border bg-white transition ${onClick ? 'cursor-pointer hover:shadow-md' : ''
                } ${isSelected ? 'border-gray-900 bg-gray-50 shadow-sm' : 'border-gray-200'}`}
        >
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                    <span className="text-xs font-mono font-bold text-gray-500">{ticket.ticket_id}</span>
                    <span className="text-xs px-2 py-0.5 rounded font-medium bg-gray-100 text-gray-700">
                        {ticket.category}
                    </span>
                </div>
                <div className="flex items-center space-x-2">
                    <span
                        className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${ticket.priority === 'Critical' || ticket.priority === 'High'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-yellow-100 text-yellow-800'
                            }`}
                    >
                        {ticket.priority}
                    </span>
                    <span
                        className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${ticket.status === 'Resolved'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-blue-100 text-blue-700'
                            }`}
                    >
                        {ticket.status}
                    </span>
                </div>
            </div>

            <h3 className="text-md font-semibold text-gray-900 mb-1">{ticket.subject}</h3>
            <p className="text-sm text-gray-600 mb-3">{ticket.description}</p>

            {ticket.admin_response ? (
                <div className="mt-3 p-3 bg-green-50 border-l-4 border-green-500 rounded text-xs text-green-900">
                    <p className="font-semibold mb-1">Official Response from Support Desk Team:</p>
                    <p>{ticket.admin_response}</p>
                </div>
            ) : ticket.ai_drafted_response ? (
                <div
                    className="mt-3 p-3 bg-gray-50 border-l-4 rounded text-xs text-gray-700"
                    style={{ borderLeftColor: 'rgb(238, 152, 162)' }}
                >
                    <p className="font-semibold mb-1 text-gray-900">AI Initial Analysis & Suggested Draft:</p>
                    <p className="whitespace-pre-line">{ticket.ai_drafted_response}</p>
                </div>
            ) : null}
        </div>
    );
}