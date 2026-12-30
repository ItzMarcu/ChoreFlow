import { PROXY_URL, sleep } from "./utils/utils.js";

export function renderCalendar() {
    getEvents(localStorage.getItem('house_url')) // recupera tutti gli eventi e li genera
        .then(events => { console.log(typeof events); console.log(events); events.forEeach(e => { updateList(e); }); })
        .catch(error => { console.error(error); });
    
    const dom = document.createElement('div');
    dom.innerHTML = `
        <h1 class="setting-title"> Eventi </h1>
        <div class="events-container">
            <!-- Esempio di event-card 
            <div class="event-card">
                <div class="event-card-date"> 21 <p class="event-card-date-month">Gennaio</p>
                <div class="event-card-content>
                    <p class="event-card-content-title"> Compleanno Mattia </p>
                    <p class= "event-card-content-description"> Pulire cucina e sala </p>
                </div>
            </div>
            -->

            <!-- Aggiungere qui tutte le event-cards -->

            <!-- Creazione di una event card -->
            <div class="rooms-settings-modal-create-room creation">
                <button type="button" id="create-event">Aggiungi un evento +</button> 
            </div>
        </div>
        
        <div class="rooms-settings-creation-modal hidden">
            <h3>Aggiungi un nuovo evento</h3>
            <p class="settings-item-desc">Potrai modificare i dettagli in seguito</p>
            <div class="create-house-confirmation">
                <span class="settings-item-title"> Titolo dell'evento</span>
                <input type="text" placeholder="Festa di compleanno" id="event-title" required>
                
                <span class="settings-item-title"> Descrione dell'evento</span>
                <input type="text" placeholder="Descrivi brevemente l'evento" id="event-description" required>

                <span class="settings-item-title"> Data dell'evento </span>
                <input type="date" id="event-date" required> <!-- Controllare il CSS di questa parte -->

                <div class="rooms-settings-creation-modal-buttons"> 
                    <button type="button" id="back" class="important">Indietro</button>
                    <button type="button" id="confirm-event-creation">Crea evento!</button>
                </div>
            </div>
        </div>

        <div class="toast hidden">
            <p id="info"></p>
        </div>
    `;

    /** Creazione di un evento */
    dom.querySelector('#create-event').addEventListener('click', (e) => {
        e.preventDefault();
        dom.querySelector('.rooms-settings-creation-modal').classList.remove('hidden');
    });

    /** Conferma di creazione evento */
    dom.querySelector('#confirm-event-creation').addEventListener('click', async (e) => {
        e.preventDefault();

        dom.querySelector('#confirm-event-creation').disabled = true;
        dom.querySelector('#confirm-event-creation').opacity = '0.7';
        dom.querySelector('#confirm-event-creation').textContent = "Creando l'evento";

        const title = dom.querySelector('#event-title').value.trim() ?? '';
        const description = dom.querySelector('#event-description').value.trim() ?? '';
        const date = dom.querySelector('#event-date').value.trim() ?? '';
        
        if (!title || !description || !date) {
            dom.querySelector('#confirm-event-creation').disabled = false;
            dom.querySelector('#confirm-event-creation').opacity = '1';
            dom.querySelector('#confirm-event-creation').textContent = "Crea evento!";

            dom.querySelector('.toast').classList.remove('hidden');
            dom.querySelector('#info').innerHTML = 'Tutti i campi devono essere compilati';

            await sleep(3500);

            dom.querySelector('.toast').classList.add('hidden');
            dom.querySelector('#info').innerHTML = '';

            return;
        }
        
        const creator = localStorage.getItem('nome') ?? '';
        if (!creator) {
            dom.querySelector('.toast').classList.remove('hidden');
            dom.querySelector('#info').innerHTML = 'Errore durante il recupero del nome del creatore';

            await sleep(3500);

            dom.querySelector('.toast').classList.add('hidden');
            dom.querySelector('#info').innerHTML = '';

            return;
        }

        /** Chiama la proxy */
        // POST api/create_event
        const response = await fetch(`${PROXY_URL}/api/create_event`, { 
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                datetime: date,
                title: title, 
                description: description, 
                house_url: localStorage.getItem('house_url'),
                creator: creator,
            }),
            signal: AbortSignal.timeout(5000) // timeout
        });

        if (!response.ok) {     
            dom.querySelector('.toast').classList.remove('hidden');
            dom.querySelector('#info').innerHTML = "Errore durante la creazione dell'evento";

            await sleep(3500);

            dom.querySelector('.toast').classList.add('hidden');
            dom.querySelector('#info').innerHTML = '';

            return;
        }  

        const data = await response.json();
        const rawEvent = Array.isArray(data) ? data[0] : (data.event ?? data);
        if (!rawEvent) { console.warn('Evento mancante nella risposta'); return; }
        
        const event = {
            id: rawEvent.id,
            title: rawEvent.title, 
            description: rawEvent.description ?? '',
            date: rawEvent.datetime ?? '30-12-9999', 
            house_url: rawEvent.house_url,
            creator: rawEvent.creator,
            createdAt: new Date(rawEvent.timestamp)
        };

        // TODO: Svuotare tutti i campi!

        updateList(event);
        dom.querySelector('.toast').classList.remove('hidden');
        dom.querySelector('#info').innerHTML = 'Evento creato con successo!';

        await sleep(3500);

        dom.querySelector('.toast').classList.add('hidden');
        dom.querySelector('#info').innerHTML = '';

        console.info('Evento creato correttamente');
        
    });

    /** Quando si preme il tasto indietro */
    dom.querySelector('#back').addEventListener('click', (e) => {
        dom.querySelector('.rooms-settings-creation-modal').classList.add('hidden');
        return;
    });

    /** ================== UTILS ================= */
    /** Converte da numero a nome del mese */
    const monthNumberToMonthNameConverter = {
        "01": "Gennaio",
        "02": "Febbraio",
        "03": "Marzo", 
        "04": "Aprile",
        "05": "Maggio", 
        "06": "Giugno",
        "07": "Luglio", 
        "08": "Agosto", 
        "09": "Settembre", 
        "10": "Ottobre", 
        "11": "Novembre",
        "12": "Dicembre"
    };
    
    /** Inserisce nel dom un evento */
    function updateList(event) {
        const { date, title, description = '', creator } = event; 
        const parts = date.slice(0, 10).split('-');
        const [d, m, y] = parts[0].length === 4
        ? [parts[2], parts[1], parts[0]]
        : parts;
        
        // TODO: sistemare gli undefined
        // capire come usare creator
        const eventTemplate = `
            <div class="event-card" creator="${creator}">
                <div class="event-card-date"> ${d} <p class="event-card-date-month"> ${monthNumberToMonthNameConverter[m]} </p> </div>
                <div class="event-card-content>
                    <p class="event-card-content-title"> ${title} </p>
                    <p class= "event-card-content-description"> ${description} </p>
                </div>
            </div>
        `;
        
        // Controlla se events_list continene eventTemplate nel localStorage per deduplica
        let events_list = JSON.parse(localStorage.getItem('events_list') || []);
        if (!events_list.includes(eventTemplate)) { 
            events_list.push(eventTemplate);
            localStorage.setItem('events_list', JSON.stringify(events_list));
        }

        dom.querySelector('.events-container').insertAdjacentHTML('afterbegin', eventTemplate);
    }

    /** Recupera tutti gli eventi dato un house_url*/
    // Restituisce un Array
    async function getEvents(house_url) {
        const response = await fetch(`${PROXY_URL}/api/get_events?house_url=${house_url}`, {
            method: 'GET',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const data = await response.json();
        if (!response.ok) {
            dom.querySelector('.toast').classList.remove('hidden');
            dom.querySelector('#info').innerHTML = data.error;

            await sleep(3500);

            dom.querySelector('.toast').classList.add('hidden');
            dom.querySelector('#info').innerHTML = '';

            return [];
        }

        return Array.isArray(data.events) ? data.events : ['non da errore in getEvents()']; 
    }

    return dom;
}