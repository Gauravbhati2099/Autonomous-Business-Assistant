
from database.mongo import document_requests_collection
from nodes.email.document_worker import worker_loop
if __name__ == "__main__":

    worker_loop(
        document_requests_collection
    )
