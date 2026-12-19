const ROWS = [1, 2, 3, 4, 5];
const LBS_PER_KG = 2.205;

const field = id => document.getElementById(id);
const number = id => parseInt(field(id).value) || 0;
const selected = name => parseFloat(document.querySelector(`input[name="${name}"]:checked`).value);
const show = (id, value, unit = "") => { field(id).value = value.toFixed(0) + unit; };

// Basal Metabolic Rate
function changeBMR() {
	const kg = number("lbs") / LBS_PER_KG;
	const cm = (number("ft") * 12 + number("in")) * 2.54;
	const bodyFat = number("bf");

	const bmr = bodyFat
		? 370 + 21.6 * (1 - bodyFat / 100) * kg // Katch-McArdle
		: 10 * kg + 6.25 * cm - 5 * number("age") + selected("SexRadio"); // Mifflin-St Jeor

	show("BMR", bmr.toFixed(0) < 900 ? 0 : bmr);
	if (kg) changeTDEE();
}

// Total Daily Energy Expenditure: 1.15 covers little to no activity, and exercise is added on top
function changeTDEE() {
	const kg = number("lbs") / LBS_PER_KG;
	let burned = 0;

	ROWS.forEach(row => {
		const met = parseFloat(field("activities" + row).value) || 0;
		show("Cal" + row, met * 3.5 * kg / 200 * number("time" + row));
		burned += number("Cal" + row);
	});

	show("CalTotal", burned);
	show("TDEE", number("BMR") * 1.15 + burned);
	changeTotalCalories();
}

// Total calories and macronutrients
function changeTotalCalories() {
	const goal = selected("GoalRadio");
	const tdee = number("TDEE");
	const kg = number("lbs") / LBS_PER_KG;

	show("TotalCalories", tdee * goal);
	const total = number("TotalCalories");
	if (!kg || !total) return;

	const protein = kg * (goal === 0.8 ? 2.2 : 1.8);
	const carbs = kg * 3 + number("CalTotal") / 4 + (total - tdee) / 4;
	const fat = Math.max(0, (total - protein * 4 - carbs * 4) / 9);

	show("Proteing", protein, "g");
	show("Carbsg", carbs, "g");
	show("Fatg", fat, "g");
	show("Proteinperc", protein * 4 / total * 100, "%");
	show("Carbsperc", carbs * 4 / total * 100, "%");
	show("Fatperc", fat * 9 / total * 100, "%");
}

// Fill the exercise lists from METs.csv: activity, specific motion, METs
async function loadExercises() {
	const response = await fetch("METs.csv");
	const lines = (await response.text()).split(/\r?\n/).slice(1).filter(Boolean);

	ROWS.forEach(row => {
		lines.forEach(line => {
			const [, name, met] = line.split(",");
			field("activities" + row).add(new Option(name, met));
		});
	});
}

["age", "ft", "in", "lbs", "bf"].forEach(id => field(id).addEventListener("input", changeBMR));
document.querySelectorAll('input[name="SexRadio"]').forEach(radio => radio.addEventListener("change", changeBMR));
document.querySelectorAll('input[name="GoalRadio"]').forEach(radio => radio.addEventListener("change", changeTotalCalories));
ROWS.forEach(row => {
	// select2 announces changes through jQuery
	$("#activities" + row).select2().on("change", changeTDEE);
	field("time" + row).addEventListener("change", changeTDEE);
});
loadExercises();
