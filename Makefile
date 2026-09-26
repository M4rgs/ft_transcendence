all:
	docker compose up
	
clean:
	docker compose down --rmi all --volumes

re: clean all