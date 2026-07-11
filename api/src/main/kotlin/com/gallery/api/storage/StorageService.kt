package com.gallery.api.storage

import com.gallery.api.config.StorageProperties
import org.springframework.stereotype.Service
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider
import software.amazon.awssdk.regions.Region
import software.amazon.awssdk.services.s3.S3Client
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest
import software.amazon.awssdk.services.s3.model.GetObjectRequest
import software.amazon.awssdk.services.s3.model.PutObjectRequest
import software.amazon.awssdk.services.s3.presigner.S3Presigner
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest
import software.amazon.awssdk.services.s3.presigner.model.PutObjectPresignRequest
import java.net.URI
import java.time.Duration

data class PresignedUpload(val storageKey: String, val uploadUrl: String)

@Service
class StorageService(private val props: StorageProperties) {

    private val presigner: S3Presigner = S3Presigner.builder()
        .region(Region.of(props.region.ifBlank { "us-east-1" }))
        .apply { if (props.endpoint.isNotBlank()) endpointOverride(URI.create(props.endpoint)) }
        .serviceConfiguration(
            software.amazon.awssdk.services.s3.S3Configuration.builder()
                .pathStyleAccessEnabled(props.endpoint.isNotBlank())
                .build()
        )
        .credentialsProvider(
            StaticCredentialsProvider.create(AwsBasicCredentials.create(props.accessKey, props.secretKey))
        )
        .build()

    private val s3Client: S3Client = S3Client.builder()
        .region(Region.of(props.region.ifBlank { "us-east-1" }))
        .apply { if (props.endpoint.isNotBlank()) endpointOverride(URI.create(props.endpoint)) }
        .forcePathStyle(props.endpoint.isNotBlank())
        .credentialsProvider(
            StaticCredentialsProvider.create(AwsBasicCredentials.create(props.accessKey, props.secretKey))
        )
        .build()

    fun presignUpload(key: String, contentType: String): PresignedUpload {
        val putRequest = PutObjectRequest.builder()
            .bucket(props.bucket)
            .key(key)
            .contentType(contentType)
            .build()

        val presignRequest = PutObjectPresignRequest.builder()
            .signatureDuration(Duration.ofMinutes(15))
            .putObjectRequest(putRequest)
            .build()

        val url = presigner.presignPutObject(presignRequest).url().toString()
        return PresignedUpload(storageKey = key, uploadUrl = url)
    }

    fun presignDownload(key: String, ttl: Duration = Duration.ofHours(1)): String {
        val getRequest = GetObjectRequest.builder().bucket(props.bucket).key(key).build()
        val presignRequest = GetObjectPresignRequest.builder()
            .signatureDuration(ttl)
            .getObjectRequest(getRequest)
            .build()
        return presigner.presignGetObject(presignRequest).url().toString()
    }

    fun publicUrl(key: String): String =
        if (props.publicBaseUrl.isNotBlank()) "${props.publicBaseUrl.trimEnd('/')}/$key" else presignDownload(key)

    fun getObjectBytes(key: String): ByteArray {
        val request = GetObjectRequest.builder().bucket(props.bucket).key(key).build()
        return s3Client.getObjectAsBytes(request).asByteArray()
    }

    fun delete(key: String) {
        s3Client.deleteObject(DeleteObjectRequest.builder().bucket(props.bucket).key(key).build())
    }
}
