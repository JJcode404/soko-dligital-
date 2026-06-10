Soko Safi - Inventory REST API

Overview
This is a Spring Boot (Java 21, Maven) REST API for a small inventory management system called "Soko Safi".

Tech stack

- Java 21
- Spring Boot
- Maven
- PostgreSQL
- Spring Data JPA
- Lombok

Project structure (src/main/java/sokosafi/sokos_safi_api)

- controller - REST controllers
- service - service interfaces
- service.impl - service implementations
- repository - Spring Data repositories
- model/entity - JPA entity classes
- dto - request/response DTOs
- exception - global exception handling

Running

1. Create PostgreSQL database (local):

```bash
# replace with your postgres user/password
sudo -u postgres psql -c "CREATE DATABASE sokodigital;"
sudo -u postgres psql -c "CREATE USER sokouser WITH PASSWORD 'sokopass';"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE sokodigital TO sokouser;"
```

2. Configure DB credentials via environment variables or edit `src/main/resources/application.properties`:

```bash
export SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/sokodigital
export SPRING_DATASOURCE_USERNAME=sokouser
export SPRING_DATASOURCE_PASSWORD=sokopass
```

3. Build and run:

```bash
mvn clean package
mvn spring-boot:run
```

API Endpoints (examples)

Products

- GET /api/products?page=0&size=10 - paginated list
- GET /api/products/search?name=soap&page=0&size=10 - search by name
- GET /api/products/{id}
- POST /api/products

Example POST body (create product):

```json
{
  "name": "Soap Bar",
  "description": "Handmade soap",
  "quantity": 100,
  "price": 2.5,
  "categoryId": 1
}
```

Categories

- GET /api/categories
- GET /api/categories/{id}
- POST /api/categories

Example POST body (create category):

```json
{
  "name": "Cleaning"
}
```

Users

- GET /api/users
- GET /api/users/{id}
- POST /api/users

Example POST body (create user):

```json
{
  "username": "alice",
  "email": "alice@example.com",
  "password": "secret123"
}
```

Notes

- Passwords are stored in plain text in this example. For production, hash passwords (BCrypt) and add authentication.
- `spring.jpa.hibernate.ddl-auto=update` is convenient for development; switch to migrations (Flyway/Liquibase) for production.
