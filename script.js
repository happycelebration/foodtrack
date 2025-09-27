// Supabase init
const supabaseUrl = "https://gujeuhdclldnrbpkjgdq.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd1amV1aGRjbGxkbnJicGtqZ2RxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg5NzIzMzQsImV4cCI6MjA3NDU0ODMzNH0.sSj0_pYanw7Prd_Sj_tUrRE8zEO20QBJOmrTR54pbEI";
const supabase = supabase.createClient(supabaseUrl, supabaseKey);

const container = document.getElementById("cards-container");

// Generate today's card
const today = new Date().toISOString().split("T")[0]; // yyyy-mm-dd
createCard("Day", today);
createCard("Night", today);

async function createCard(type, date) {
  const card = document.createElement("div");
  card.className = "card";

  card.innerHTML = `
    <div class="card-inner">
      <div class="card-front">
        <h3>${type} - ${date}</h3>
        <div class="meal" id="${type}-apple">
          <span>🍎 Apple</span>
          <input type="file" onchange="uploadImage('${date}','${type}-apple','apple',this)">
          <img src="" alt="No image">
        </div>
        <div class="meal" id="${type}-milk">
          <span>🥛 Milk</span>
          <input type="file" onchange="uploadImage('${date}','${type}-milk','milk',this)">
          <img src="" alt="No image">
        </div>
      </div>
      <div class="card-back">
        <h3>${type} Night - ${date}</h3>
        <p>Review your meals 🍽️</p>
      </div>
    </div>
  `;
  container.appendChild(card);

  // Load saved images
  await loadMeals(date, type, "apple");
  await loadMeals(date, type, "milk");
}

async function uploadImage(date, elementId, mealName, input) {
  const file = input.files[0];
  if (!file) return;

  const filePath = `${date}_${mealName}_${crypto.randomUUID()}`;
  let { data, error } = await supabase.storage.from("food-uploads").upload(filePath, file);

  if (error) {
    alert("Upload failed!");
    console.log(error);
    return;
  }

  const { data: publicUrl } = supabase.storage.from("food-uploads").getPublicUrl(filePath);

  // Save DB record
  await supabase.from("meals").insert([
    { date: date, meal_name: mealName, photo_url: publicUrl.publicUrl }
  ]);

  // Update UI
  const mealDiv = document.getElementById(elementId);
  mealDiv.classList.add("eaten");
  mealDiv.querySelector("img").src = publicUrl.publicUrl;
}

async function loadMeals(date, type, mealName) {
  let { data, error } = await supabase
    .from("meals")
    .select("*")
    .eq("date", date)
    .eq("meal_name", mealName);

  if (data && data.length > 0) {
    const mealDiv = document.getElementById(`${type}-${mealName}`);
    mealDiv.classList.add("eaten");
    mealDiv.querySelector("img").src = data[0].photo_url;
  }
}
