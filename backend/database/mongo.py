"""Central MongoDB configuration and collection exports for the backend."""

import os

from dotenv import load_dotenv
from pymongo import MongoClient


load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")
DB_NAME = os.getenv("DB_NAME")
REQUESTS_MONGO_URI = os.getenv("REQUESTS_MONGO_URI")
REQUESTS_DB_NAME = os.getenv("REQUESTS_DB_NAME", "document_queue")
MONGODB_URI = os.getenv("MONGODB_URI") or MONGO_URI
MONGODB_DATABASE = os.getenv("MONGODB_DATABASE") or DB_NAME
CATALOG_COLLECTION_NAME = "item_library"
DOCUMENT_REQUESTS_COLLECTION_NAME = "document_requests"

mongo_client = MongoClient(MONGO_URI)
db = mongo_client[DB_NAME]

requests_client = MongoClient(REQUESTS_MONGO_URI)
requests_db = requests_client[REQUESTS_DB_NAME]

catalog_collection = db[CATALOG_COLLECTION_NAME]
document_requests_collection = requests_db[DOCUMENT_REQUESTS_COLLECTION_NAME]


def get_catalog_cache():
    """Return the catalog data as a list for fast in-memory access."""
    return list(catalog_collection.find({}))


def get_document_requests_url():
    """Return the MongoDB URL string for the document requests collection."""
    return f"{REQUESTS_MONGO_URI}/{requests_db.name}/{document_requests_collection.name}"

