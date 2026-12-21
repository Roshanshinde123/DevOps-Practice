FROM eclipse-temurin:21-jdk
WORKDIR /app
COPY String2.java .
RUN javac String2.java
CMD ["java","String2"]
