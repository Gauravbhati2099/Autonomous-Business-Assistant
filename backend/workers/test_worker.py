import dramatiq

from broker import broker


@dramatiq.actor
def hello_world(
    name:str
):
    print(f"Hello, {name}!")


