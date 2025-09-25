import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { AlertCircle, CheckCircle, Loader2, RefreshCw, Plus, AlertTriangle } from 'lucide-react';
import './BookingTable.css';

const BookingTable = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [classifying, setClassifying] = useState(new Set());

  // Sample booking data
  const sampleBookings = useMemo(() => [
    {
      id: 1,
      customerName: "John Smith",
      companyName: "Smith Industries",
      appointmentDate: "2024-01-15T10:00:00Z",
      description: "Old furniture and electronics from office renovation",
      products: ["Office Furniture", "Electronics", "General Waste"],
      internalNotes: "Customer mentioned some old computer monitors and printers"
    },
    {
      id: 2,
      customerName: "Maria Garcia",
      companyName: "Garcia Manufacturing",
      appointmentDate: "2024-01-16T14:30:00Z",
      description: "Industrial cleaning chemicals and solvents from production line shutdown",
      products: ["Chemicals", "Industrial Waste", "Solvents"],
      internalNotes: "Contains sulfuric acid and flammable solvents - handle with extreme care"
    },
    {
      id: 3,
      customerName: "David Johnson",
      companyName: "Johnson Auto Repair",
      appointmentDate: "2024-01-17T09:15:00Z",
      description: "Used motor oil, brake fluid, and antifreeze from auto shop",
      products: ["Motor Oil", "Brake Fluid", "Antifreeze"],
      internalNotes: "Standard automotive fluids - all properly contained"
    },
    {
      id: 4,
      customerName: "Sarah Wilson",
      companyName: "Wilson Dental Clinic",
      appointmentDate: "2024-01-18T11:00:00Z",
      description: "Old dental equipment and office supplies",
      products: ["Medical Equipment", "Office Supplies"],
      internalNotes: "Equipment may contain mercury from old dental amalgam equipment"
    },
    {
      id: 5,
      customerName: "Mike Brown",
      companyName: "Brown Construction",
      appointmentDate: "2024-01-19T08:00:00Z",
      description: "Construction debris, old paint cans, and asbestos tiles",
      products: ["Construction Debris", "Paint", "Asbestos Materials"],
      internalNotes: "CONFIRMED ASBESTOS - requires special handling and disposal procedures"
    },
    {
      id: 6,
      customerName: "Lisa Anderson",
      companyName: "Anderson Restaurant",
      appointmentDate: "2024-01-20T13:30:00Z",
      description: "Kitchen equipment, food waste, and cleaning supplies",
      products: ["Kitchen Equipment", "Food Waste", "Cleaning Supplies"],
      internalNotes: "Standard restaurant waste - no hazardous materials"
    },
    {
      id: 7,
      customerName: "Robert Taylor",
      companyName: "Taylor Chemical Lab",
      appointmentDate: "2024-01-21T15:45:00Z",
      description: "Laboratory chemicals, expired reagents, and contaminated glassware",
      products: ["Laboratory Chemicals", "Reagents", "Glassware"],
      internalNotes: "Multiple hazardous chemicals including hydrofluoric acid, cyanide compounds, and radioactive isotopes"
    },
    {
      id: 8,
      customerName: "Jennifer Lee",
      companyName: "Lee Printing Company",
      appointmentDate: "2024-01-22T10:30:00Z",
      description: "Old printing presses, paper waste, and ink cartridges",
      products: ["Printing Equipment", "Paper Waste", "Ink Cartridges"],
      internalNotes: "Ink cartridges may contain residual toner - standard disposal"
    },
    {
      id: 9,
      customerName: "Tom Davis",
      companyName: "Davis Farm Equipment",
      appointmentDate: "2024-01-23T12:00:00Z",
      description: "Pesticides, herbicides, and contaminated soil from crop treatment",
      products: ["Pesticides", "Herbicides", "Contaminated Soil"],
      internalNotes: "Highly toxic agricultural chemicals - requires certified hazardous waste disposal"
    },
    {
      id: 10,
      customerName: "Amanda White",
      companyName: "White Office Solutions",
      appointmentDate: "2024-01-24T16:00:00Z",
      description: "Old computers, monitors, and office furniture",
      products: ["Computers", "Monitors", "Office Furniture"],
      internalNotes: "Standard e-waste - no hazardous materials mentioned"
    }
  ], []);

  // Load sample data on component mount
  useEffect(() => {
    setBookings(sampleBookings);
  }, [sampleBookings]);

  // Classify a single booking
  const classifyBooking = async (booking) => {
    setClassifying(prev => new Set(prev).add(booking.id));
    setError(null);

    try {
      const response = await axios.post('/classify', {
        description: booking.description,
        products: booking.products,
        internalNotes: booking.internalNotes
      });

      const classificationResult = {
        hazardous: response.data.hazardous,
        confidence: response.data.confidence,
        reasons: response.data.reasons,
        classifiedAt: new Date().toISOString()
      };

      setBookings(prev => prev.map(b => 
        b.id === booking.id 
          ? { ...b, classification: classificationResult }
          : b
      ));
    } catch (err) {
      console.error('Classification error:', err);
      setError(`Failed to classify booking ${booking.id}: ${err.response?.data?.message || err.message}`);
    } finally {
      setClassifying(prev => {
        const newSet = new Set(prev);
        newSet.delete(booking.id);
        return newSet;
      });
    }
  };

  // Classify all unclassified bookings
  const classifyAll = async () => {
    setLoading(true);
    setError(null);

    const unclassifiedBookings = bookings.filter(b => !b.classification);
    
    try {
      for (const booking of unclassifiedBookings) {
        await classifyBooking(booking);
      }
    } catch (error) {
      console.error('Error in classifyAll:', error);
      setError('Error occurred during batch classification');
    } finally {
      setLoading(false);
    }
  };

  // Add new booking
  const addNewBooking = () => {
    const newId = Math.max(...bookings.map(b => b.id)) + 1;
    
    // Generate random booking data
    const customerNames = ["Alice Johnson", "Bob Smith", "Carol Davis", "David Wilson", "Emma Brown"];
    const companyNames = ["Tech Solutions", "Industrial Corp", "Medical Center", "Auto Repair", "Construction Co"];
    const industries = ["Technology", "Manufacturing", "Healthcare", "Automotive", "Construction"];
    
    // Random templates for more realistic data
    const templates = [
      // Hazardous templates
      {
        description: "Laboratory waste from research facility shutdown",
        products: ["Chemical Reagents", "Lab Equipment", "Contaminated Materials"],
        internalNotes: "Contains various chemicals and biological samples - requires special handling",
        hazardous: true
      },
      {
        description: "Old batteries and electronic waste from warehouse cleanup",
        products: ["Batteries", "Electronic Waste", "Circuit Boards"],
        internalNotes: "Mixed battery types including lithium and lead-acid - some may be damaged",
        hazardous: true
      },
      {
        description: "Paint and solvent waste from automotive shop",
        products: ["Paint Cans", "Solvents", "Thinners"],
        internalNotes: "Various automotive paints and cleaning solvents - check for flammability",
        hazardous: true
      },
      // Non-hazardous templates
      {
        description: "Office furniture and equipment from office renovation",
        products: ["Office Chairs", "Desks", "Filing Cabinets"],
        internalNotes: "Standard office furniture in good condition - no special requirements",
        hazardous: false
      },
      {
        description: "Food waste and packaging materials from restaurant",
        products: ["Food Waste", "Cardboard", "Plastic Containers"],
        internalNotes: "Organic waste and clean packaging materials - standard disposal",
        hazardous: false
      },
      {
        description: "Textile waste and old clothing from retail store",
        products: ["Clothing", "Fabric", "Textile Waste"],
        internalNotes: "Clean textile materials suitable for donation or recycling",
        hazardous: false
      }
    ];
    
    const randomTemplate = templates[Math.floor(Math.random() * templates.length)];
    const randomCustomer = customerNames[Math.floor(Math.random() * customerNames.length)];
    const randomCompany = companyNames[Math.floor(Math.random() * companyNames.length)];
    const randomIndustry = industries[Math.floor(Math.random() * industries.length)];
    
    // Generate random date within the next 30 days
    const randomDate = new Date();
    randomDate.setDate(randomDate.getDate() + Math.floor(Math.random() * 30));
    
    const newBooking = {
      id: newId,
      customerName: randomCustomer,
      companyName: `${randomIndustry} ${randomCompany}`,
      appointmentDate: randomDate.toISOString(),
      description: randomTemplate.description,
      products: [...randomTemplate.products],
      internalNotes: randomTemplate.internalNotes,
      expectedHazardous: randomTemplate.hazardous
    };
    
    setBookings(prev => [...prev, newBooking]);
  };

  // Format date for display
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get hazardous status display
  const getHazardousStatus = (booking) => {
    if (!booking.classification) {
      return { text: 'Not Classified', className: 'status-pending' };
    }
    
    if (booking.classification.hazardous) {
      return { text: 'Yes', className: 'status-hazardous' };
    } else {
      return { text: 'No', className: 'status-safe' };
    }
  };

  const unclassifiedCount = bookings.filter(b => !b.classification).length;
  const hazardousCount = bookings.filter(b => b.classification?.hazardous).length;
  const safeCount = bookings.filter(b => b.classification?.hazardous === false).length;

  return (
    <div className="booking-table-container">
      <div className="table-header">
        <div className="table-title">
          <h2>Booking Classifications</h2>
          <div className="stats">
            <span className="stat total">
              <CheckCircle size={14} />
              Total: {bookings.length}
            </span>
            <span className="stat pending">
              <AlertTriangle size={14} />
              Pending: {unclassifiedCount}
            </span>
            <span className="stat hazardous">
              <AlertCircle size={14} />
              Hazardous: {hazardousCount}
            </span>
            <span className="stat safe">
              <CheckCircle size={14} />
              Safe: {safeCount}
            </span>
          </div>
        </div>
        
        <div className="table-actions">
          <button 
            onClick={addNewBooking}
            className="btn btn-secondary"
            disabled={loading}
          >
            <Plus size={16} />
            Add Booking
          </button>
          
          <button 
            onClick={classifyAll}
            className="btn btn-primary"
            disabled={loading || unclassifiedCount === 0}
          >
            {loading ? (
              <>
                <Loader2 size={16} className="spinning" />
                Classifying...
              </>
            ) : (
              <>
                <RefreshCw size={16} />
                Classify All ({unclassifiedCount})
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="error-message">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      <div className="table-wrapper">
        <table className="booking-table">
          <thead>
            <tr>
              <th>Customer Name</th>
              <th>Company Name</th>
              <th>Appointment Date</th>
              <th>Hazardous</th>
              <th>Confidence</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map(booking => {
              const status = getHazardousStatus(booking);
              const isClassifying = classifying.has(booking.id);
              
              return (
                <tr key={booking.id} className="booking-row">
                  <td className="customer-name">
                    <strong>{booking.customerName}</strong>
                  </td>
                  <td className="company-name">
                    {booking.companyName}
                  </td>
                  <td className="appointment-date">
                    {formatDate(booking.appointmentDate)}
                  </td>
                  <td className="hazardous-status">
                    <span className={`status-badge ${status.className}`}>
                      {booking.classification ? (
                        <>
                          {booking.classification.hazardous ? (
                            <AlertCircle size={14} />
                          ) : (
                            <CheckCircle size={14} />
                          )}
                          {status.text}
                        </>
                      ) : (
                        status.text
                      )}
                    </span>
                  </td>
                  <td className="confidence">
                    {booking.classification ? (
                      <span className="confidence-badge">
                        {Math.round(booking.classification.confidence * 100)}%
                      </span>
                    ) : (
                      <span className="confidence-badge pending">-</span>
                    )}
                  </td>
                  <td className="actions">
                    {!booking.classification ? (
                      <button
                        onClick={() => classifyBooking(booking)}
                        className="btn btn-small btn-primary"
                        disabled={isClassifying}
                      >
                        {isClassifying ? (
                          <Loader2 size={14} className="spinning" />
                        ) : (
                          <RefreshCw size={14} />
                        )}
                        Classify
                      </button>
                    ) : (
                      <button
                        onClick={() => classifyBooking(booking)}
                        className="btn btn-small btn-secondary"
                        disabled={isClassifying}
                      >
                        {isClassifying ? (
                          <Loader2 size={14} className="spinning" />
                        ) : (
                          <RefreshCw size={14} />
                        )}
                        Re-classify
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {bookings.length === 0 && (
        <div className="empty-state">
          <p>No bookings available. Click "Add Booking" to get started.</p>
        </div>
      )}
    </div>
  );
};

export default BookingTable;
