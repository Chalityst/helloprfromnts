package com.gallery.api.storage

import com.gallery.api.config.StorageProperties
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty
import org.springframework.stereotype.Service
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider
import software.amazon.awssdk.regions.Region
import software.amazon.awssdk.services.s3.S3Client
import software.amazon.awssdk.services.s3.S3Configuration
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest
import software.amazon.awssdk.services.s3.model.GetObjectRequest
import software.amazon.awssdk.services.s3.model.HeadObjectRequest
import software.amazon.awssdk.services.s3.model.PutObjectRequest
import software.amazon.awssdk.services.s3.model.S3Exception
import software.amazon.awssdk.services.s3.presigner.S3Presigner
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest
import software.amazon.awssdk.services.s3.presigner.model.PutObjectPresignRequest
import java.net.URI
import java.time.Duration

/** S3-compatible object storage (AWS S3, Cloudflare R2, MinIO). */
@Service
@ConditionalOnProperty(prefix = "app.storage", name = ["provider"], havingValue = "s3", matchIfMissing = true)
class S3StorageService(private val props: StorageProperties) : StorageService {

    private val credentials = StaticCredentialsProvider.create(AwsBasicCredentials.create(props.accessKey, props.secretKey))
    private val region = Region.of(props.region.ifBlank { "us-east-1" })

    private val presigner: S3Presigner = S3Presigner.builder()
        .region(region)
        .apply { if (props.endpoint.isNotBlank()) endpointOverride(URI.create(props.endpoint)) }
        .serviceConfiguration(S3Configuration.builder().pathStyleAccessEnabled(props.endpoint.isNotBlank()).build())
        .credentialsProvider(credentials)
        .build()

    private val s3Client: S3Client = S3Client.builder()
        .region(region)
        .apply { if (props.endpoint.isNotBlank()) endpointOverride(URI.create(props.endpoint)) }
        .forcePathStyle(props.endpoint.isNotBlank())
        .credentialsProvider(credentials)
        .build()

    override fun presignUpload(key: String, contentType: String): PresignedUpload {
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

    private fun presignDownload(key: String, ttl: Duration = Duration.ofHours(1)): String {
        val getRequest = GetObjectRequest.builder().bucket(props.bucket).key(key).build()
        val presignRequest = GetObjectPresignRequest.builder()
            .signatureDuration(ttl)
            .getObjectRequest(getRequest)
            .build()
        return presigner.presignGetObject(presignRequest).url().toString()
    }

    override fun publicUrl(key: String): String =
        if (props.publicBaseUrl.isNotBlank()) "${props.publicBaseUrl.trimEnd('/')}/$key" else presignDownload(key)

    override fun getObjectBytes(key: String): ByteArray {
        val request = GetObjectRequest.builder().bucket(props.bucket).key(key).build()
        return s3Client.getObjectAsBytes(request).asByteArray()
    }

    override fun objectSize(key: String): Long? =
        try {
            s3Client.headObject(HeadObjectRequest.builder().bucket(props.bucket).key(key).build()).contentLength()
        } catch (ex: S3Exception) {
            if (ex.statusCode() == 404) null else throw ex
        }

    override fun delete(key: String) {
        s3Client.deleteObject(DeleteObjectRequest.builder().bucket(props.bucket).key(key).build())
    }
}
