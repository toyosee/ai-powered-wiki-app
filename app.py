from flask import Flask, request, jsonify
from flask_cors import CORS
import wikipediaapi
import wikipedia
import difflib
import spacy
import requests
import re
from rapidfuzz import process
from sentence_transformers import SentenceTransformer, util

# Initialize Flask app
app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})

# Initialize NLP
nlp = spacy.load("en_core_web_sm")

# Wikipedia API setup
wiki_wiki = wikipediaapi.Wikipedia(user_agent='WikiApp (elijah@example.com)', language='en')

# Build a richer index for fuzzy and semantic matching
topics = ["history", "science", "technology", "culture", "politics", "education"]
wiki_index = []
for topic in topics:
    wiki_index += wikipedia.search(topic)
wiki_index = list(set(wiki_index))  # remove duplicates

# Load semantic model and encode index
semantic_model = SentenceTransformer('all-MiniLM-L6-v2')
wiki_embeddings = semantic_model.encode(wiki_index, convert_to_tensor=True)

# Entity extraction function
def extract_entities(text):
    doc = nlp(text)
    return [ent.text for ent in doc.ents if ent.label_ in ["PERSON", "ORG", "GPE"]]

# Token-level fuzzy correction
def correct_spelling(query, index):
    tokens = query.split()
    corrected = []
    for token in tokens:
        match, score, _ = process.extractOne(token, index)
        corrected.append(match if score > 70 else token)
    return ' '.join(corrected)

# Semantic match fallback
def semantic_match(query, index, embeddings):
    doc = nlp(query)
    if any(ent.label_ in ["PERSON", "GPE", "ORG"] for ent in doc.ents):
        return "__SKIP_SEMANTIC__"  # Don't use semantic match for named entities

    query_embedding = semantic_model.encode(query, convert_to_tensor=True)
    scores = util.cos_sim(query_embedding, embeddings)[0]
    best_idx = scores.argmax().item()
    return index[best_idx]

def get_closest_match(query, index):
    match, score, _ = process.extractOne(query, index)
    return match if score > 50 else "something similar"


# # Spell correction using fuzzy matching
# def correct_spelling(query, index):
#     match, score, _ = process.extractOne(query, index)
#     return match if score > 70 else query

# def get_closest_match(query, index):
#     match, score, _ = process.extractOne(query, index)
#     return match if score > 50 else "something similar"

def get_best_page(query, wiki):
    query = query.strip().lower()
    entities = extract_entities(query)
    if not entities:
        entities = [query]

    def normalize(text):
        return re.sub(r'[^a-z0-9]', '', text.lower())

    def is_entity_match(page, entities):
        title_norm = normalize(page.title)
        summary = page.summary.lower()
        return any(normalize(ent) in title_norm for ent in entities) or any(ent in summary for ent in entities)

    def prioritize_nigerian_pages(pages):
        return sorted(pages, key=lambda p: (
            'nigeria' in p.title.lower() or 'nigerian' in p.title.lower()
        ), reverse=True)

    def get_fuzzy_match(query, search_results):
        return difflib.get_close_matches(query, search_results, n=5, cutoff=0.4)

    disambiguation_map = {
    # Technology & Programming
    "python": "Python_(programming_language)",
    "ai": "Artificial_intelligence",
    "artificial intelligence": "Artificial_intelligence",
    "machine learning": "Machine_learning",
    "blockchain": "Blockchain",
    "cryptocurrency": "Cryptocurrency",
    "chatgpt": "ChatGPT",
    "copilot": "Microsoft_Copilot",
    "javascript": "JavaScript",
    "html": "HTML",
    "css": "Cascading_Style_Sheets",
    "linux": "Linux",
    "windows": "Microsoft_Windows",

    # Nigerian Politics & Governance
    "nasir el-rufai": "Nasir_El-Rufai",
    "muhammadu buhari": "Muhammadu_Buhari",
    "bola tinubu": "Bola_Tinubu",
    "peter obi": "Peter_Obi",
    "atiku abubakar": "Atiku_Abubakar",
    "nigerian president": "President_of_Nigeria",
    "inec": "Independent_National_Electoral_Commission",
    "apc": "All_Progressives_Congress",
    "pdp": "Peoples_Democratic_Party",
    "senate": "Senate_(Nigeria)",
    "house of reps": "House_of_Representatives_(Nigeria)",
    "governor": "Governor_(Nigeria)",

    # Nigerian Geography
    "abuja": "Abuja",
    "lagos": "Lagos",
    "kaduna": "Kaduna_State",
    "kano": "Kano_State",
    "rivers": "Rivers_State",
    "jos": "Jos",
    "niger delta": "Niger_Delta",
    "benue": "Benue_State",
    "sokoto": "Sokoto_State",
    "enugu": "Enugu_State",
    "ibadan": "Ibadan",
    "nigeria": "Nigeria",

    # Culture & Religion
    "yoruba": "Yoruba_people",
    "igbo": "Igbo_people",
    "hausa": "Hausa_people",
    "christianity": "Christianity",
    "islam": "Islam",
    "traditional religion": "Traditional_African_religion",
    "nollywood": "Nollywood",
    "afrobeats": "Afrobeats",
    "wizkid": "Wizkid",
    "burna boy": "Burna_Boy",
    "davido": "Davido",

    # Education
    "education": "Education",
    "university of lagos": "University_of_Lagos",
    "abu zaria": "Ahmadu_Bello_University",
    "covenant university": "Covenant_University",
    "waec": "West_African_Examinations_Council",
    "jamb": "Joint_Admissions_and_Matriculation_Board",

    # Economy & Finance
    "money": "Money",
    "economy": "Economy",
    "cbn": "Central_Bank_of_Nigeria",
    "naira": "Nigerian_naira",
    "inflation": "Inflation",
    "oil": "Petroleum_industry_in_Nigeria",
    "startup": "Startup_company",
    "fintech": "Financial_technology",

    # Sports
    "cricket": "Cricket",
    "football": "Association_football",
    "super eagles": "Nigeria_national_football_team",
    "nff": "Nigeria_Football_Federation",
    "premier league": "Premier_League",
    "arsenal": "Arsenal_F.C.",
    "chelsea": "Chelsea_F.C.",
    "man united": "Manchester_United_F.C.",
    "anthony joshua": "Anthony_Joshua",

    # Philosophy & Humanities
    "philosophy": "Philosophy",
    "ethics": "Ethics",
    "logic": "Logic",
    "language": "Language",
    "history": "History",
    "sociology": "Sociology",
    "psychology": "Psychology",

    # Global Figures & Concepts
    "elon musk": "Elon_Musk",
    "barack obama": "Barack_Obama",
    "donald trump": "Donald_Trump",
    "naija":"Nigeria",
    "china": "China",
    "usa": "United_States",
    "uk": "United_Kingdom",
    "un": "United_Nations",
    "eu": "European_Union",
    "climate change": "Climate_change",
    }

    # Disambiguation
    if query in disambiguation_map:
        try:
            page = wiki.page(disambiguation_map[query])
            if page.exists():
                return page
        except Exception as e:
            print(f"Disambiguation error for '{query}': {e}")

    # Entity-based search
    for ent in entities:
        try:
            page = wiki.page(ent)
            if page.exists() and is_entity_match(page, entities):
                return page
        except Exception as e:
            print(f"Entity search error for '{ent}': {e}")

    # Direct page
    try:
        page = wiki.page(query)
        if page.exists() and is_entity_match(page, entities):
            return page
    except Exception as e:
        print(f"Direct page error for '{query}': {e}")

    # Search results
    try:
        search_results = wikipedia.search(query)
        fuzzy_matches = get_fuzzy_match(query, search_results)
        candidates = fuzzy_matches + search_results

        for result in candidates:
            try:
                page = wiki.page(result)
                if page.exists() and is_entity_match(page, entities):
                    return page
            except Exception as e:
                print(f"Search result error for '{result}': {e}")

        # Fallback: return first Nigerian-relevant page
        for result in prioritize_nigerian_pages([wiki.page(r) for r in search_results if wiki.page(r).exists()]):
            return result

    except Exception as e:
        print(f"Search error: {e}")

    return None


@app.route('/summary', methods=['GET'])
def get_summary():
    query = request.args.get('query')
    if not query:
        return jsonify({'error': 'Missing query parameter'}), 400

    page = get_best_page(query, wiki_wiki)
    if page:
        return jsonify({'summary': page.summary})
    else:
        return jsonify({'summary': 'No summary available.'}), 404

@app.route('/sections', methods=['GET'])
def get_sections():
    query = request.args.get('query')
    page = get_best_page(query, wiki_wiki)
    if not page:
        return jsonify({'sections': 'No sections available.'}), 404

    def extract_sections(sections):
        return [{'title': s.title, 'text': s.text} for s in sections if s.text.strip()]

    return jsonify({'sections': extract_sections(page.sections)})

@app.route('/image', methods=['GET'])
def get_image():
    query = request.args.get('query')
    if not query:
        return jsonify({'error': 'Missing query parameter'}), 400

    page = get_best_page(query, wiki_wiki)
    if not page:
        return jsonify({'image': ''})

    title = page.title
    mediawiki_url = "https://en.wikipedia.org/w/api.php"
    params = {
        "action": "query",
        "titles": title,
        "prop": "pageimages",
        "format": "json",
        "pithumbsize": 500
    }

    response = requests.get(mediawiki_url, params=params).json()
    pages = response.get("query", {}).get("pages", {})
    for page_id, page_data in pages.items():
        thumbnail = page_data.get("thumbnail", {})
        if "source" in thumbnail:
            return jsonify({'image': thumbnail["source"]})

    return jsonify({'image': ''})

@app.route('/details', methods=['GET'])
def get_details():
    query = request.args.get('query')
    if not query:
        return jsonify({'error': 'Missing query parameter'}), 400

    page = get_best_page(query, wiki_wiki)
    if not page:
        return jsonify({'error': 'Page not found'}), 404

    title = page.title
    mediawiki_url = "https://en.wikipedia.org/w/api.php"

    page_id_resp = requests.get(mediawiki_url, params={
        "action": "query",
        "titles": title,
        "format": "json"
    }).json()

    pages = page_id_resp.get("query", {}).get("pages", {})
    page_id = next(iter(pages))
    if page_id == "-1":
        return jsonify({'error': 'Invalid page'}), 404

    details_resp = requests.get(mediawiki_url, params={
        "action": "query",
        "prop": "extlinks|revisions",
        "pageids": page_id,
        "rvprop": "content",
        "format": "json",
        "ellimit": "max"
    }).json()

    page_data = details_resp.get("query", {}).get("pages", {}).get(page_id, {})
    extlinks = page_data.get("extlinks", [])
    external_links = [link["*"] for link in extlinks]

    revisions = page_data.get("revisions", [])
    wikitext = revisions[0].get("*", "") if revisions else ""
    references = re.findall(r'<ref[^>]*>(.*?)</ref>', wikitext, re.DOTALL)
    cleaned_refs = [re.sub(r'<.*?>', '', ref).strip() for ref in references]

    return jsonify({
        'external_links': external_links,
        'references': cleaned_refs
    })

@app.route('/category', methods=['GET'])
def get_category():
    query = request.args.get('query')
    if not query:
        return jsonify({'error': 'Missing query parameter'}), 400

    page = get_best_page(query, wiki_wiki)
    if not page:
        return jsonify({'category': 'Unknown'}), 404

    categories = page.categories
    category_map = {
        "Science": ["Physics", "Biology", "Chemistry", "Astronomy"],
        "History": ["World War", "Ancient", "Empire", "Colonial"],
        "Literature": ["Poetry", "Novels", "Drama", "Authors"],
        "Technology": ["Computing", "Software", "Engineering", "AI"],
        "Geography": ["Countries", "Cities", "Regions", "Maps"]
    }

    def match_category(cat_name):
        for broad, keywords in category_map.items():
            if any(keyword.lower() in cat_name.lower() for keyword in keywords):
                return broad
        return None

    matched = set()
    for cat in categories.keys():
        name = cat.replace("Category:", "")
        result = match_category(name)
        if result:
            matched.add(result)

    return jsonify({'category': list(matched) or ['Uncategorized']})

def classify_query_type(query):
    doc = nlp(query)
    for ent in doc.ents:
        if ent.label_ == "PERSON":
            return "person"
        elif ent.label_ == "GPE":
            return "place"
        elif ent.label_ == "ORG":
            return "organization"
    if any(word in query.lower() for word in ["protest", "war", "election", "movement", "revolution"]):
        return "event"
    if any(word in query.lower() for word in ["technology", "software", "tool", "platform", "app"]):
        return "technology"
    return "concept"

def generate_follow_ups(query, category):
    templates = {
        "person": [
            f"What were {query}'s major achievements?",
            f"What roles has {query} held in government?",
            f"What controversies has {query} been involved in?",
            f"What is {query}'s political ideology?",
            f"How has {query} influenced Nigerian politics?",
            f"What do critics and supporters say about {query}?"
        ],
        "place": [
            f"What is the history of {query}?",
            f"What are the major industries in {query}?",
            f"Who governs {query} currently?",
            f"What challenges does {query} face today?",
            f"What cultural groups are prominent in {query}?",
            f"How has {query} changed over the years?"
        ],
        "event": [
            f"What triggered the {query}?",
            f"What were the outcomes of the {query}?",
            f"Who were the key voices during the {query}?",
            f"How did the government respond to the {query}?",
            f"What was the international reaction to {query}?",
            f"How is {query} remembered today?"
        ],
        "concept": [
            f"How does {query} work?",
            f"What are the benefits and risks of {query}?",
            f"How is {query} used in Nigeria?",
            f"What are the ethical debates around {query}?",
            f"How is {query} shaping the future?",
            f"What are the latest developments in {query}?"
        ],
        "organization": [
            f"What is the role of {query} in Nigeria?",
            f"How is {query} structured?",
            f"What challenges has {query} faced?",
            f"What reforms are proposed for {query}?",
            f"How does {query} ensure transparency?",
            f"What is public perception of {query}?"
        ],
        "technology": [
            f"What problems does {query} solve?",
            f"How is {query} being adopted in Africa?",
            f"What industries use {query} the most?",
            f"What are the limitations of {query}?",
            f"How does {query} compare to other technologies?",
            f"What’s the future of {query} in Nigeria?"
        ]
    }
    return templates.get(category, [
        f"What are the historical impacts of {query}?",
        f"Who were the key figures involved in {query}?",
        f"How does {query} relate to African development?",
        f"Can you explain {query} in simpler terms?",
        f"What controversies surround {query}?",
        f"How is {query} viewed today?"
    ])

# NLP AI implementation
@app.route('/ai-query', methods=['POST'])
def ai_query():
    data = request.get_json()
    query = data.get('query')

    if not query:
        return jsonify({'error': 'Missing query'}), 400

    corrected_query = correct_spelling(query, wiki_index)
    page = get_best_page(corrected_query, wiki_wiki)

    if not page:
        semantic_suggestion = semantic_match(corrected_query, wiki_index, wiki_embeddings)

        if semantic_suggestion == "__SKIP_SEMANTIC__":
            return jsonify({
                'summary': f"I couldn’t find an exact match for **{query}**, and semantic search was skipped due to named entities.",
                'followUps': [
                    "Try rephrasing your question",
                    "Ask about a broader topic instead",
                    "Explore related historical figures"
                ],
                'sources': [],
                'entities': []
            }), 200

        page = get_best_page(semantic_suggestion, wiki_wiki)
        if not page:
            return jsonify({
                'summary': f"I couldn’t find an exact match for **{query}**, but maybe you meant **{semantic_suggestion}**?",
                'followUps': [
                    f"What is {semantic_suggestion} about?",
                    f"How is {semantic_suggestion} connected to global history?",
                    "Can you tell me more about related topics?"
                ],
                'sources': [],
                'entities': []
            }), 200

        corrected_query = semantic_suggestion

    doc = nlp(corrected_query)
    entities = [{'text': ent.text, 'label': ent.label_} for ent in doc.ents]
    category = classify_query_type(corrected_query)
    follow_ups = generate_follow_ups(corrected_query, category)

    chat_response = (
        f"Alright, here’s what I found about {corrected_query}:\n\n"
        f"{page.summary}\n\n"
        "Would you like to explore related topics or dive deeper?"
    )

    return jsonify({
        'summary': chat_response,
        'followUps': follow_ups,
        'sources': [page.fullurl],
        'entities': entities
    })

if __name__ == '__main__':
    app.run(debug=True)