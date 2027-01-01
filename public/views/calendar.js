import { PROXY_URL, sleep } from "./utils/utils.js";

// TODO: Cercare di sistemare sti pulsanti di merda

export function renderCalendar() {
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

        </div>
        <!-- Creazione di una event card -->
            <div class="rooms-settings-modal-create-room creation">
                <button type="button" id="create-event">Aggiungi un evento +</button> 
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
        
        /** Svuota tutti i campi dopo la chiamata alla proxy */
        dom.querySelectorAll('input').forEach(input => {
            input.value = '';
        });

        dom.querySelector('.rooms-settings-creation-modal').classList.add('hidden'); 

        console.log('Sono a 152');

        updateList(event);
        window.location.reload();

        console.log('SOno a 157')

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
        const { id, datetime, title, description = '', creator } = event; 
        const parts = datetime.slice(0, 10).split('-');
        const [d, m, y] = parts[0].length === 4
        ? [parts[2], parts[1], parts[0]]
        : parts;

        const deleteButton = String(localStorage.getItem('nome')) == String(creator) ? `
                <button type="button" class="event-card-delete" aria-label="Elimina evento">
                    <!-- icona SVG cestino -->
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                      <path d="M3 6h18" />
                      <path d="M8 6V4h8v2" />
                      <path d="M19 6l-1 14H6L5 6" />
                      <path d="M10 11v6M14 11v6" />
                    </svg>
                </button>
            ` : '';

        const eventTemplate = `
            <div class="event-card" creator="${creator}" event_id="${id}">
                <div class="event-card-date"> ${d} <p class="event-card-date-month"> ${monthNumberToMonthNameConverter[m]} </p> </div>
                <div class="event-card-content">
                    <p class="event-card-content-title"> ${title} </p>
                    <p class= "event-card-content-description"> ${description} </p>
                </div>
                ${deleteButton}
            </div>
        `;

        /** Controlla se events_list continene eventTemplate nel localStorage per deduplica */
        let events_list = JSON.parse(localStorage.getItem('events_list')) || [];
        if (!events_list.includes(eventTemplate)) { 
            events_list.push(eventTemplate);
            localStorage.setItem('events_list', JSON.stringify(events_list));
        }
        
        const card = document.createElement('div');
        card.classList.add('fade-in');
        card.innerHTML = eventTemplate;

        dom.querySelector('.events-container').appendChild(card);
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

        return data.events; 
    }

    /** renderizza gli events dal localStorage */
    function renderEventsFromLocalStorageArray(eventsArr) {
        const fragment = document.createDocumentFragment();
        
        eventsArr.forEach(e => {
            const card = document.createElement('div');
            card.innerHTML = e;
            card.classList.add('fade-in');
            fragment.appendChild(card);
        });

        dom.querySelector('.events-container').appendChild(fragment);
    }

    /** Controlla se nel localStorage sono presenti gli eventi */
    // smette di chiamare l'endpoint ad ogni reload
    if (!JSON.parse(localStorage.getItem('events_list'))) {
        getEvents(localStorage.getItem('house_url'))
            .then(events => { events.forEach(e => { updateList(e); }); })
            .catch(error => { console.error(error); });
    }

    else {
        renderEventsFromLocalStorageArray(JSON.parse(localStorage.getItem('events_list')));
    }


    const eventCardsCointainer = dom.querySelector('.events-container');
    if (eventCardsCointainer && !eventCardsCointainer.dataset.deleteBound) {
        eventCardsCointainer.dataset.deleteBound = 'true';

        eventCardsCointainer.addEventListener('click', async (e) => {
            const deleteButton = e.target.closest('.event-card-delete');
            if (!deleteButton) { return; }

            e.preventDefault();
            const card = deleteButton.closest('.event-card');
            const eventId = card?.getAttribute('event_id');
            const creator = card?.getAttribute('creator');
            const house_url = localStorage.getItem('house_url');
            if (!eventId || !house_url || !creator) { return; }

            deleteButton.disabled = true;
            deleteButton.style.opacity = '0.75';

            try {
                const response = await fetch(`${PROXY_URL}/api/delete_event`, {
                    method: 'POST',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        id: eventId,
                        house_url: house_url,
                        creator: creator
                    })
                });
                
                const data = await response.json();
                if (!response.ok || data.success === false) {
                    console.error(data);

                    dom.querySelector('.toast').classList.remove('hidden');
                    dom.querySelector('#info').innerHTML = "Errore durante l'eliminazione dell'evento";

                    await sleep(3500);

                    dom.querySelector('.toast').classList.add('hidden');
                    dom.querySelector('#info').innerHTML = '';

                    return;
                }

                console.info(`Evento ${eventId} eliminato con successo`);

                dom.querySelector('.toast').classList.remove('hidden');
                dom.querySelector('#info').innerHTML = 'Evento eliminato con successo';

                await sleep(3500);

                dom.querySelector('.toast').classList.add('hidden');
                dom.querySelector('#info').innerHTML = '';

            } catch (error) {
                console.error(error);
                deleteButton.disabled = false;
                deleteButton.style.opacity = '1';

                dom.querySelector('.toast').classList.remove('hidden');
                dom.querySelector('#info').innerHTML = "Errore durante l'eliminazione dell'evento";

                await sleep(3500);

                dom.querySelector('.toast').classList.add('hidden');
                dom.querySelector('#info').innerHTML = '';
            }
        });
    }

    const cachedEvents = JSON.parse(localStorage.getItem('events_list') || 'null');
    if (Array.isArray(cachedEvents) && cachedEvents.length > 0) {
        renderEventsFromLocalStorageArray(cachedEvents);
    } else {
        getEvents(localStorage.getItem('house_url'))
            .then(events => {
                eventCardsCointainer.replaceChildren();
                events.forEach(e => updateList(e));
            })
            .catch(error => console.error(error));
    }

    return dom;
}