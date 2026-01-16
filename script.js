// Default data to show on first load
const initialTickets = [
    {
        id: '1',
        empName: "Alice Smith",
        refId: "REF-101",
        appName: "Outlook",
        actionType: "Password Reset",
        description: "User cannot login after holiday.",
        creationDate: "2023-10-25T09:30"
    },
    {
        id: '2',
        empName: "Bob Jones",
        refId: "REF-102",
        appName: "SAP",
        actionType: "Add User",
        description: "New hire needing access to finance module.",
        creationDate: "2023-10-26T14:15"
    }
];

// --- HELPER FUNCTIONS ---

// Get tickets from Local Storage or return defaults
function getTickets() {
    const stored = localStorage.getItem('myTickets');
    if (!stored) {
        // Initialize with default data if empty
        localStorage.setItem('myTickets', JSON.stringify(initialTickets));
        return initialTickets;
    }
    return JSON.parse(stored);
}

// Save tickets to Local Storage
function saveTickets(tickets) {
    localStorage.setItem('myTickets', JSON.stringify(tickets));
}

// --- DASHBOARD LOGIC (index.html) ---

function renderDashboard() {
    const container = document.getElementById('ticket-container');
    if (!container) return; // Not on index page

    const tickets = getTickets();
    container.innerHTML = '';

    if (tickets.length === 0) {
        document.getElementById('no-tickets-msg').style.display = 'block';
        return;
    }

    tickets.forEach(ticket => {
        const col = document.createElement('div');
        col.className = 'col-md-6';
        col.innerHTML = `
            <div class="card ticket-card h-100">
                <div class="card-body">
                    <h5 class="card-title">${ticket.appName} - ${ticket.refId}</h5>
                    <h6 class="card-subtitle mb-2 text-muted">${ticket.actionType}</h6>
                    <p class="card-text"><strong>Employee:</strong> ${ticket.empName}</p>
                    <p class="card-text"><small class="text-muted">Created: ${new Date(ticket.creationDate).toLocaleString()}</small></p>
                    
                    <div class="d-flex gap-2 mt-3">
                        <a href="ticket.html?id=${ticket.id}" class="btn btn-outline-primary w-100">View Details</a>
                        <button onclick="deleteTicket('${ticket.id}')" class="btn btn-outline-danger">Remove</button>
                    </div>
                </div>
            </div>
        `;
        container.appendChild(col);
    });
}

function deleteTicket(id) {
    if(confirm("Are you sure you want to delete this ticket?")) {
        let tickets = getTickets();
        tickets = tickets.filter(t => t.id !== id);
        saveTickets(tickets);
        renderDashboard(); // Re-render the list
    }
}

// --- FORM LOGIC (ticket.html) ---

function loadTicketDetails() {
    const form = document.getElementById('ticket-form');
    if (!form) return; // Not on ticket page

    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');

    if (id && id !== 'new') {
        // Edit Mode: Fill form
        const tickets = getTickets();
        const ticket = tickets.find(t => t.id === id);
        
        if (ticket) {
            document.getElementById('ticket-id').value = ticket.id;
            document.getElementById('empName').value = ticket.empName;
            document.getElementById('refId').value = ticket.refId;
            document.getElementById('appName').value = ticket.appName;
            document.getElementById('actionType').value = ticket.actionType;
            document.getElementById('description').value = ticket.description;
            document.getElementById('creationDate').value = ticket.creationDate;
            document.getElementById('page-title').innerText = "Edit Ticket";
        }
    } else {
        // New Mode: Set default date
        document.getElementById('page-title').innerText = "Create New Ticket";
        const now = new Date();
        now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
        document.getElementById('creationDate').value = now.toISOString().slice(0,16);
    }

    // Handle Submit
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        saveTicketData();
    });
}

function saveTicketData() {
    const idInput = document.getElementById('ticket-id').value;
    const tickets = getTickets();
    
    const newTicket = {
        id: idInput ? idInput : Date.now().toString(), // Generate ID if new
        empName: document.getElementById('empName').value,
        refId: document.getElementById('refId').value,
        appName: document.getElementById('appName').value,
        actionType: document.getElementById('actionType').value,
        description: document.getElementById('description').value,
        creationDate: document.getElementById('creationDate').value
    };

    if (idInput) {
        // Update existing
        const index = tickets.findIndex(t => t.id === idInput);
        tickets[index] = newTicket;
    } else {
        // Add new
        tickets.push(newTicket);
    }

    saveTickets(tickets);
    window.location.href = 'index.html'; // Go back home
}