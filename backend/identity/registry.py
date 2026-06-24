"""Static identity registry used by the backend for local resolution tests."""

CUSTOMER_REGISTRY = {
    "mock-user": {

        "customer_id": "CUST001",

        "customer_name": "Gaurav",

        "customer_type": "known",

        "aliases": [
            "GB",
            "Gaurav Singh Bhati"
        ],

        "external_ids": [
            "cust_001"
        ],

        "projects": [
            "persistent_chat"
        ],

        "permissions": {

            "collections": [
                "quote_revisions",
                "quotes",
                "item_library"
            ]
        }
    },

    "guest-user": {

        "customer_id": None,

        "customer_type": "unknown",

        "aliases": [],

        "external_ids": [],

        "projects": [],

        "permissions": {

            "collections": []
        }
    }
}
