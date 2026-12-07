all:
	docker compose up 

stop:
	docker compose stop

down:
	docker compose down

clean:
	docker compose down --rmi all --volumes --remove-orphans

fclean: clean

re: fclean all

logs:
	docker compose logs -f

ps:
	docker compose ps

ssl:
	openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  		-keyout nginx/certs/privkey.pem \
  		-out nginx/certs/fullchain.pem \
  		-subj "/CN=localhost"