import './SeatGrid.css';

const SeatGrid = ({ seats, selectedSeats, onToggleSeat }) => {
  // Group seats by row
  const rows = seats.reduce((acc, seat) => {
    if (!acc[seat.row]) {
      acc[seat.row] = [];
    }
    acc[seat.row].push(seat);
    return acc;
  }, {});

  return (
    <div className="seat-grid-container">
      <div className="screen-indicator">STAGE / SCREEN</div>
      <div className="seat-grid">
        {Object.entries(rows).map(([rowLabel, rowSeats]) => (
          <div key={rowLabel} className="seat-row">
            <span className="row-label">{rowLabel}</span>
            <div className="seats">
              {rowSeats.map(seat => {
                const isSelected = selectedSeats.includes(seat.id);
                let seatClass = 'seat ';
                if (!seat.isAvailable) seatClass += 'booked';
                else if (isSelected) seatClass += 'selected';
                else if (seat.isVip) seatClass += 'vip';
                else seatClass += 'available';

                return (
                  <button
                    key={seat.id}
                    className={seatClass}
                    onClick={() => seat.isAvailable && onToggleSeat(seat.id)}
                    disabled={!seat.isAvailable}
                    title={`${seat.id} - ${seat.isVip ? 'VIP' : 'Standard'} - LKR ${seat.isVip ? 1.5 * 1000 : 1000}`} // Price mock
                  >
                    {seat.number}
                  </button>
                );
              })}
            </div>
            <span className="row-label">{rowLabel}</span>
          </div>
        ))}
      </div>
      
      <div className="seat-legend glass-panel">
        <div className="legend-item"><div className="seat-box available"></div> Available</div>
        <div className="legend-item"><div className="seat-box selected"></div> Selected</div>
        <div className="legend-item"><div className="seat-box vip"></div> VIP</div>
        <div className="legend-item"><div className="seat-box booked"></div> Booked</div>
      </div>
    </div>
  );
};

export default SeatGrid;
