const CZ_DESTINATIONS = {
  manali: { label: "Manali", type: "hill", perDay: 2200, perTrip: 900 },
  goa: { label: "Goa", type: "beach", perDay: 2000, perTrip: 1200 },
  delhi: { label: "Delhi", type: "city", perDay: 1600, perTrip: 700 },
  jaipur: { label: "Jaipur", type: "heritage", perDay: 1800, perTrip: 800 },
  kerala: { label: "Kerala", type: "backwater", perDay: 2400, perTrip: 1100 },
  darjeeling: { label: "Darjeeling", type: "hill", perDay: 3000, perTrip: 1300 }
};

const CZ_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const CZ_SEASON_MULT = {
  hill: [1.05, 1.05, 1.15, 1.28, 1.32, 1.22, 0.85, 0.85, 1.05, 1.22, 1.12, 1.08],
  beach: [1.28, 1.22, 1.1, 0.95, 0.9, 0.8, 0.8, 0.85, 0.95, 1.05, 1.22, 1.32],
  city: [1.15, 1.15, 1.05, 0.9, 0.8, 0.8, 0.9, 0.95, 1.05, 1.15, 1.22, 1.22],
  heritage: [1.22, 1.22, 1.1, 0.9, 0.8, 0.8, 0.9, 0.95, 1.05, 1.15, 1.25, 1.25],
  backwater: [1.32, 1.26, 1.15, 1.0, 0.9, 0.8, 0.8, 0.85, 1.0, 1.1, 1.26, 1.36]
};

const CZ_HOTEL = { budget: 0.85, standard: 1.0, premium: 1.35, luxury: 1.85 };
const CZ_HOTEL_LABEL = { budget: "Budget", standard: "Standard", premium: "Premium", luxury: "Luxury" };

const CZ_TRANSPORT = { shared: 0, train: 900, private: 2200, flight: 4500 };
const CZ_TRANSPORT_LABEL = { shared: "Shared coach", train: "AC train", private: "Private car", flight: "Flight" };

const CZ_ACTIVITY_WEIGHT = {
  adventure: 0.2,
  hiking: 0.12,
  cultural: 0.12,
  beach: 0.15,
  sightseeing: 0.08,
  food: 0.1
};

const CZ_ACTIVITY_LABEL = {
  adventure: "Adventure (bungee, zip line)",
  hiking: "Hiking & nature",
  cultural: "Cultural tours",
  beach: "Beach activities",
  sightseeing: "Sightseeing",
  food: "Local food trail"
};

const CZ_ACTIVITIES_BY_DESTINATION = {
  manali: ["adventure", "hiking", "sightseeing", "food"],
  goa: ["beach", "cultural", "sightseeing", "food"],
  delhi: ["cultural", "sightseeing", "food"],
  jaipur: ["cultural", "hiking", "sightseeing", "food"],
  kerala: ["beach", "hiking", "cultural", "food"],
  darjeeling: ["hiking", "sightseeing", "cultural", "food"]
};

function czSeasonName(month) {
  if (month === 12 || month <= 2) return "winter";
  if (month <= 5) return "summer";
  if (month <= 8) return "monsoon";
  return "autumn";
}

function czGroupFactor(people) {
  if (people <= 1) return 1;
  if (people === 2) return 0.97;
  if (people <= 4) return 0.94;
  if (people <= 8) return 0.9;
  return 0.86;
}

function czMoney(n) {
  return "Rs " + Math.round(n).toLocaleString("en-IN");
}

function czEstimate(input) {
  const dest = CZ_DESTINATIONS[input.destination];
  const month = Number(input.month);
  const duration = Math.max(1, Number(input.duration));
  const people = Math.max(1, Number(input.people));
  const hotelMult = CZ_HOTEL[input.hotel] || 1;
  const transportPer = CZ_TRANSPORT[input.transport] || 0;
  const seasonMult = CZ_SEASON_MULT[dest.type][month - 1];

  const baseDay = dest.perDay * hotelMult;
  const baseStay = baseDay * duration;
  const seasonDelta = baseStay * (seasonMult - 1);
  const fees = dest.perTrip;
  const subtotalPer = baseStay + seasonDelta + fees + transportPer;

  const activityMult = 1 + input.activities.reduce((s, a) => s + (CZ_ACTIVITY_WEIGHT[a] || 0), 0);
  const activitiesPer = subtotalPer * (activityMult - 1);
  const perPerson = subtotalPer + activitiesPer;

  const gross = perPerson * people;
  const total = gross * czGroupFactor(people);
  const discount = gross - total;

  return {
    total: Math.round(total),
    perPerson: Math.round(perPerson),
    seasonName: czSeasonName(month),
    seasonMult: seasonMult,
    rows: [
      { label: "Stay & hotel (" + duration + " days \u00d7 " + CZ_HOTEL_LABEL[input.hotel] + ")", value: baseStay * people },
      { label: "Season adjustment (" + czSeasonName(month) + ")", value: seasonDelta * people },
      { label: "Entry & local fees", value: fees * people },
      { label: "Transport (" + CZ_TRANSPORT_LABEL[input.transport] + ")", value: transportPer * people },
      { label: "Activities (" + input.activities.length + " selected)", value: activitiesPer * people }
    ],
    discount: discount
  };
}

function czBuildForm(form) {
  const now = new Date();
  const defaultMonth = now.getMonth() + 1;

  const destOptions = Object.keys(CZ_DESTINATIONS)
    .map((k) => '<option value="' + k + '">' + CZ_DESTINATIONS[k].label + "</option>")
    .join("");
  const monthOptions = CZ_MONTHS
    .map((m, i) => '<option value="' + (i + 1) + '"' + (i + 1 === defaultMonth ? " selected" : "") + ">" + m + "</option>")
    .join("");

  form.innerHTML =
    '<div class="field-grid">' +
      '<div class="field">' +
        '<label for="cz-destination">Destination</label>' +
        '<select id="cz-destination" name="destination" required>' +
          '<option value="">Select destination</option>' + destOptions +
        "</select>" +
      "</div>" +
      '<div class="field">' +
        '<label for="cz-month">Travel month</label>' +
        '<select id="cz-month" name="month" required>' + monthOptions + "</select>" +
      "</div>" +
      '<div class="field">' +
        '<label for="cz-duration">Duration (days)</label>' +
        '<input id="cz-duration" name="duration" type="number" min="1" max="30" value="5" required>' +
      "</div>" +
      '<div class="field">' +
        '<label for="cz-people">Number of people</label>' +
        '<input id="cz-people" name="people" type="number" min="1" max="20" value="2" required>' +
      "</div>" +
      '<div class="field">' +
        '<label for="cz-hotel">Hotel tier</label>' +
        '<select id="cz-hotel" name="hotel">' +
          '<option value="budget">Budget</option>' +
          '<option value="standard" selected>Standard</option>' +
          '<option value="premium">Premium</option>' +
          '<option value="luxury">Luxury</option>' +
        "</select>" +
      "</div>" +
      '<div class="field">' +
        '<label for="cz-transport">Transport</label>' +
        '<select id="cz-transport" name="transport">' +
          '<option value="shared" selected>Shared coach</option>' +
          '<option value="train">AC train</option>' +
          '<option value="private">Private car</option>' +
          '<option value="flight">Flight</option>' +
        "</select>" +
      "</div>" +
      '<div class="field full">' +
        '<label>Activities</label>' +
        '<div class="activities" data-activities></div>' +
      "</div>" +
      '<div class="field full">' +
        '<button type="submit" class="btn">Get Price Prediction</button>' +
      "</div>" +
    "</div>";

  if (!form.closest(".modal-panel")) {
    const back = document.createElement("a");
    back.href = "index.html";
    back.className = "back-btn";
    back.textContent = "\u2b05 Go back to main page";
    form.appendChild(back);
  }
}

function czRenderActivities(form, destination) {
  const box = form.querySelector("[data-activities]");
  if (!box) return;
  const ids = CZ_ACTIVITIES_BY_DESTINATION[destination] || [];
  box.innerHTML = ids
    .map((id) => {
      const checked = id === "sightseeing" ? " checked" : "";
      return (
        '<label><input type="checkbox" value="' + id + '"' + checked + "> " + CZ_ACTIVITY_LABEL[id] + "</label>"
      );
    })
    .join("");
}

function initCustomizeForm() {
  const form = document.querySelector("[data-customize-form]");
  if (!form) return;

  const result = document.querySelector("[data-price-result]");
  const priceEl = document.querySelector("[data-estimated-price]");
  const breakdownEl = document.querySelector("[data-breakdown]");
  const noteEl = document.querySelector("[data-request-note]");

  czBuildForm(form);

  const destinationSelect = form.querySelector('[name="destination"]');
  destinationSelect.addEventListener("change", function () {
    czRenderActivities(form, this.value);
  });

  form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const destination = form.querySelector('[name="destination"]').value;
    const month = Number(form.querySelector('[name="month"]').value);
    const duration = Number(form.querySelector('[name="duration"]').value);
    const people = Number(form.querySelector('[name="people"]').value);
    const hotel = form.querySelector('[name="hotel"]').value;
    const transport = form.querySelector('[name="transport"]').value;
    const activities = Array.prototype.slice
      .call(form.querySelectorAll("[data-activities] input:checked"))
      .map((cb) => cb.value);

    if (!destination) {
      if (noteEl) noteEl.textContent = "Please choose a destination first.";
      return;
    }

    const estimate = czEstimate({ destination, month, duration, people, hotel, transport, activities });

    if (priceEl) priceEl.textContent = czMoney(estimate.total);
    if (breakdownEl) {
      breakdownEl.innerHTML =
        estimate.rows
          .map((r) => '<div class="row"><span>' + r.label + "</span><span>" + czMoney(r.value) + "</span></div>")
          .join("") +
        (estimate.discount > 1
          ? '<div class="row"><span>Group discount (' + people + " travellers)</span><span>-" + czMoney(estimate.discount) + "</span></div>"
          : "") +
        '<div class="row total"><span>Estimated total</span><span>' + czMoney(estimate.total) + "</span></div>";
    }
    if (result) result.style.display = "block";
    if (noteEl) noteEl.textContent = "";

    if (!isFirebaseConfigured()) {
      if (noteEl) noteEl.textContent = "(Not saved - configure Firebase to store your booking request.)";
      return;
    }

    try {
      await firebaseReady();
      const user = getAuth().currentUser;
      if (!user) {
        if (noteEl) noteEl.textContent = "(Not saved - sign in to store your booking request.)";
        return;
      }
      await addCustomRequest({
        destination: destination,
        month: CZ_MONTHS[month - 1],
        season: estimate.seasonName,
        duration: duration,
        people: people,
        hotelTier: hotel,
        transport: transport,
        activities: activities,
        estimatedPrice: estimate.total,
        perPerson: estimate.perPerson
      });
      if (noteEl) noteEl.textContent = "Your booking request has been saved. We will get back to you!";
    } catch (err) {
      if (noteEl) noteEl.textContent = "(Could not save request: " + (err.message || err) + ")";
    }
  });
}
